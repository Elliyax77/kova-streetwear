import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/products';
import './HeroRack.css';

const MAX_YAW = (63 * Math.PI) / 180;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const raisedCos = (d) => (Math.abs(d) >= 1 ? 0 : Math.cos((d * Math.PI) / 2) ** 2);

function opennessAt(delta, neighbor = 0.13) {
  return Math.min(
    1,
    raisedCos(delta) + neighbor * raisedCos(delta - 1) + 0.27 * neighbor * raisedCos(delta + 1)
  );
}

function computeRackLayout(count, activePos, params) {
  const open = Array.from({ length: count }, (_, idx) =>
    opennessAt(idx - activePos, params.neighbor)
  );
  const xs = [0];
  for (let i = 1; i < count; i++) {
    const pairOpen = (open[i] + open[i - 1]) / 2;
    xs.push(xs[i - 1] + params.step + (params.w * params.gap - params.step) * pairOpen);
  }
  const overflowShift = params.overflows ? (params.total - params.width) / 2 + 0.12 * params.w : 0;
  const progress = count > 1 ? clamp(activePos / (count - 1), 0, 1) : 0.5;
  const mid = xs[count - 1] / 2;
  const pan = overflowShift * (1 - 2 * progress);
  return {
    x: xs.map((val) => val - mid + pan),
    open,
  };
}

function buildHangerGeometry() {
  const pts = [
    new THREE.Vector3(0, -0.42, 0),
    new THREE.Vector3(0, -0.20, 0),
    new THREE.Vector3(0, -0.11, 0),
    new THREE.Vector3(0.016, -0.068, 0),
  ];
  for (let deg = -25; deg <= 200; deg += 22.5) {
    const rad = (deg * Math.PI) / 180;
    pts.push(new THREE.Vector3(0.044 * Math.cos(rad), 0.044 * Math.sin(rad) - 0.012, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 48, 0.0058, 8, false);
}

async function loadSculptedMesh(binUrl) {
  const res = await fetch(binUrl);
  if (!res.ok) throw new Error(`${binUrl}: ${res.status}`);
  const buf = await res.arrayBuffer();
  const view = new DataView(buf);
  const vcount = view.getUint32(0, true);
  const icount = view.getUint32(4, true);

  let byteOffset = 8;
  const positions = new Float32Array(buf, byteOffset, vcount * 3);
  byteOffset += vcount * 3 * 4;

  const normInt8 = new Int8Array(buf, byteOffset, vcount * 3);
  const normals = new Float32Array(vcount * 3);
  for (let i = 0; i < normInt8.length; i++) {
    normals[i] = normInt8[i] / 127.0;
  }
  const rawNormBytes = vcount * 3;
  const pad = (4 - (rawNormBytes % 4)) % 4;
  byteOffset += rawNormBytes + pad;

  const uvUint16 = new Uint16Array(buf, byteOffset, vcount * 2);
  const uvs = new Float32Array(vcount * 2);
  for (let i = 0; i < uvUint16.length; i++) {
    uvs[i] = uvUint16[i] / 65535.0;
  }
  byteOffset += vcount * 2 * 2;

  const indices = new Uint16Array(buf, byteOffset, icount);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.computeBoundingSphere();
  return geom;
}

export default function HeroRack({ rackProducts, onSelectProduct }) {
  const count = rackProducts.length;
  const initialIndex = Math.min(4, Math.max(0, count - 1)); // Center-left hero piece (Out Of Orbit Vinotinto)
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [ready3D, setReady3D] = useState(false);

  const stageRef = useRef(null);
  const rowRef = useRef(null);
  const canvasRef = useRef(null);
  const measureCardRef = useRef(null);

  const springRef = useRef({ x: initialIndex, v: 0, target: initialIndex });
  const layoutParamsRef = useRef({
    w: 280,
    width: 1200,
    step: 80,
    total: 1200,
    overflows: false,
    neighbor: 0.13,
    gap: 0.98,
    cx: 600,
    cy: 75,
  });
  const latestPositionsRef = useRef([]);
  const pointerDragRef = useRef({
    dragging: false,
    startX: 0,
    startTarget: initialIndex,
    moved: false,
  });

  const goToIndex = useCallback(
    (idx) => {
      const clamped = clamp(idx, 0, count - 1);
      springRef.current.target = clamped;
      setActiveIndex(clamped);
    },
    [count]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const row = rowRef.current;
    if (!canvas || !stage || !row || count === 0) return;

    let disposed = false;
    let rafId = 0;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const isTouch = window.matchMedia('(hover: none)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 1, 10000);

    // Exact balanced natural cloth studio lighting (matching reference 1:1)
    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xb9b4ac, 0.75);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.95);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
    dirLight.shadow.bias = -0.0006;
    dirLight.shadow.radius = 9;
    scene.add(ambient, hemi, dirLight, dirLight.target);

    // 3D Brushed-steel cylindrical clothing rail
    const railGeom = new THREE.CylinderGeometry(1, 1, 1, 28);
    railGeom.rotateZ(Math.PI / 2);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xa6a6a6,
      metalness: 0.42,
      roughness: 0.32,
    });
    const railMesh = new THREE.Mesh(railGeom, railMat);
    scene.add(railMesh);

    // Subtle back-wall shadow receiver behind the hanging garments
    const wallGeom = new THREE.PlaneGeometry(1, 1);
    const wallMat = new THREE.ShadowMaterial({ opacity: 0.095 });
    const wallMesh = new THREE.Mesh(wallGeom, wallMat);
    wallMesh.receiveShadow = true;
    scene.add(wallMesh);

    // Shared 3D extruded crisp white coat-hanger tube
    const hangerGeom = buildHangerGeometry();
    const hangerMat = new THREE.MeshStandardMaterial({
      color: 0xf6f4ee,
      metalness: 0.08,
      roughness: 0.34,
    });

    const disposables = [railGeom, railMat, wallGeom, wallMat, hangerGeom, hangerMat];
    let garmentNodes = [];
    let viewW = 1;
    let viewH = 1;

    const measure = () => {
      if (!stage || !row) return;
      const w = measureCardRef.current ? measureCardRef.current.offsetWidth : 280;
      const rowW = row.offsetWidth;
      const rawStep = count > 1 ? (0.94 * rowW - 1.3 * w) / (count - 1) : w;
      const step =
        rowW < 768 ? w * 0.28 : clamp(rawStep, 0.08 * w, w * 0.33);
      const total = 1.25 * w + (count - 1) * step;

      const stageRect = stage.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const cx = rowRect.left - stageRect.left + rowRect.width / 2;
      const cy = rowRect.top - stageRect.top + 0.04 * w;

      layoutParamsRef.current = {
        w,
        width: rowW,
        step,
        total,
        overflows: total > rowW,
        neighbor: 0.13,
        gap: 0.98,
        cx,
        cy,
      };

      viewW = Math.max(1, stage.clientWidth);
      viewH = Math.max(1, stage.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(viewW, viewH, false);

      const dist = Math.max(2.1 * viewW, 2.6 * viewH);
      camera.fov = (2 * Math.atan(viewH / 2 / dist) * 180) / Math.PI;
      camera.aspect = viewW / viewH;
      camera.position.set(0, 0, dist);
      camera.near = 0.3 * dist;
      camera.far = 1.7 * dist;
      camera.updateProjectionMatrix();

      railMesh.scale.set(1.6 * viewW, 0.012 * w, 0.012 * w);
      railMesh.position.set(0, viewH / 2 - cy, 0);

      wallMesh.scale.set(2 * viewW, 2 * viewH, 1);
      wallMesh.position.set(0, 0, -0.62 * w);

      const lightY = viewH / 2 - cy - 0.6 * w;
      dirLight.target.position.set(0, lightY, 0);
      dirLight.position.set(-1.5 * w, lightY + 1.9 * w, 4.6 * w);

      const sc = dirLight.shadow.camera;
      sc.left = -0.65 * viewW - w;
      sc.right = 0.65 * viewW + w;
      sc.top = 1.75 * w;
      sc.bottom = -1.75 * w;
      sc.near = w;
      sc.far = 9 * w;
      sc.updateProjectionMatrix();
    };

    // Progressive center-out loading: rail + center hoodie appear immediately, neighbors stream in seamlessly
    const MESH_VER = 'v9';
    const loader = new THREE.TextureLoader();
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    garmentNodes = new Array(count).fill(null);

    // Paint the 3D rail right away so the stage never sits blank
    measure();
    setReady3D(true);

    const startIdx = Math.min(4, Math.max(0, count - 1));
    const loadOrder = Array.from({ length: count }, (_, idx) => idx).sort(
      (a, b) => Math.abs(a - startIdx) - Math.abs(b - startIdx)
    );

    loadOrder.forEach((idx) => {
      const prod = rackProducts[idx];
      const baseName = prod.image.split('/').pop().replace(/\.(png|webp)$/i, '');
      Promise.all([
        loadSculptedMesh(`/meshes/${baseName}.bin?${MESH_VER}`),
        loader.loadAsync(`/meshes/${baseName}.webp?${MESH_VER}`),
      ])
        .then(([clothGeom, tex]) => {
          if (disposed) {
            tex.dispose();
            clothGeom.dispose();
            return;
          }

          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;

          const clothMat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.95,
            metalness: 0.0,
          });

          disposables.push(tex, clothGeom, clothMat);

          const clothMesh = new THREE.Mesh(clothGeom, clothMat);
          clothMesh.castShadow = true;
          clothMesh.receiveShadow = true;

          const hookMesh = new THREE.Mesh(hangerGeom, hangerMat);
          hookMesh.castShadow = true;

          const bodyGroup = new THREE.Group();
          bodyGroup.add(clothMesh);

          const rootGroup = new THREE.Group();
          rootGroup.add(bodyGroup, hookMesh);
          scene.add(rootGroup);

          garmentNodes[idx] = {
            root: rootGroup,
            body: bodyGroup,
            hook: hookMesh,
          };
        })
        .catch((err) => {
          console.error(`Error loading 3D garment ${baseName}:`, err);
        });
    });

    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(row);

    const swings = Array.from({ length: count }, () => ({ a: 0, v: 0, prevX: null }));
    let lastTime = 0;
    const startTime = performance.now();

    const tick = (now) => {
      if (disposed) return;
      const dt = clamp(lastTime ? (now - lastTime) / 1000 : 1 / 60, 0.001, 0.05);
      lastTime = now;

      const params = layoutParamsRef.current;
      const sp = springRef.current;

      // Critically-damped spring toward target garment
      const diff = sp.x - sp.target;
      const decay = Math.exp(-8.5 * dt);
      const stepV = (sp.v + 8.5 * diff) * dt;
      sp.x = sp.target + (diff + stepV) * decay;
      sp.v = (sp.v - 8.5 * stepV) * decay;

      // Smooth slide-in entrance on initial load
      const introT = clamp((now - startTime) / 1500, 0, 1);
      const introSlide = introT >= 1 ? 0 : (1 - introT) ** 4;

      const { x: xs, open } = computeRackLayout(count, sp.x, params);
      latestPositionsRef.current = xs.map((val) => params.cx + val);

      for (let i = 0; i < count; i++) {
        const node = garmentNodes[i];
        if (!node) continue;
        const sw = swings[i];
        const posX = xs[i] + introSlide * (0.85 * params.width + i * params.w * 0.35);
        const openVal = Math.min(1, open[i] + 0.45 * introSlide);
        const vel = sw.prevX === null ? 0 : (posX - sw.prevX) / dt;
        sw.prevX = posX;

        // Pendulum swing physics on hanger
        const targetSwing =
          clamp(0.0042 * vel, -5.5, 5.5) + 0.24 * Math.sin(now / 1300 + 1.7 * i);
        const subSteps = Math.ceil(dt / 0.008);
        const subDt = dt / subSteps;
        for (let s = 0; s < subSteps; s++) {
          sw.v += (-46 * (sw.a - targetSwing) - 5.5 * sw.v) * subDt;
          sw.a = clamp(sw.a + sw.v * subDt, -7.5, 7.5);
        }

        const idleBreath = 0.08 * Math.sin(now / 1500) * raisedCos(i - sp.x) * (1 - introSlide);
        const yaw = MAX_YAW * (1 - openVal) + idleBreath;
        const roll = (sw.a * Math.PI) / 180;
        const z = 0.62 * params.w * openVal;

        const px = params.cx + posX;
        const py = params.cy;

        node.root.position.set(px - viewW / 2, viewH / 2 - py, z);
        node.root.rotation.z = -roll;
        node.root.scale.setScalar(params.w);
        node.body.rotation.y = yaw;
        node.hook.rotation.y = 0.5 + 0.45 * yaw;
      }
      renderer.render(scene, camera);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      disposables.forEach((d) => d.dispose && d.dispose());
      renderer.dispose();
    };
  }, [count, rackProducts]);

  // Find closest garment to horizontal cursor/tap coordinate
  const findClosestGarment = (clientX) => {
    const stage = stageRef.current;
    if (!stage || latestPositionsRef.current.length === 0) return activeIndex;
    const rect = stage.getBoundingClientRect();
    const localX = clientX - rect.left;
    let bestIdx = activeIndex;
    let bestDist = Infinity;
    latestPositionsRef.current.forEach((gx, idx) => {
      const d = Math.abs(gx - localX);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    return bestIdx;
  };

  const handleMouseMove = (e) => {
    if (pointerDragRef.current.dragging) return;
    if (window.matchMedia('(hover: none)').matches) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const relY = e.clientY - rect.top;
    if (relY < 10 || relY > rect.height - 85) return;
    const idx = findClosestGarment(e.clientX);
    if (idx !== springRef.current.target) {
      goToIndex(idx);
    }
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('.rack-bottom-bar')) return;
    pointerDragRef.current = {
      dragging: true,
      startX: e.clientX,
      startTarget: springRef.current.x,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    const drag = pointerDragRef.current;
    if (!drag.dragging) {
      handleMouseMove(e);
      return;
    }
    const dx = e.clientX - drag.startX;
    if (Math.abs(dx) > 8) drag.moved = true;
    const sensitivity = Math.max(55, layoutParamsRef.current.w * 0.34);
    const nextIdx = Math.round(clamp(drag.startTarget - dx / sensitivity, 0, count - 1));
    if (nextIdx !== springRef.current.target) {
      goToIndex(nextIdx);
    }
  };

  const handlePointerUp = (e) => {
    const drag = pointerDragRef.current;
    if (!drag.dragging) return;
    drag.dragging = false;

    if (!drag.moved) {
      const clickedIdx = findClosestGarment(e.clientX);
      if (clickedIdx === activeIndex) {
        onSelectProduct(rackProducts[activeIndex]);
      } else {
        goToIndex(clickedIdx);
      }
    }
  };

  const activeProduct = rackProducts[activeIndex] || rackProducts[0];

  return (
    <section id="perchero" className="perchero-section">
      <div className="perchero-header">
        <p className="perchero-eyebrow mono">EL PERCHERO · {BRAND.drop}</p>
        <h1 className="perchero-title">
          Escoge tu <span className="perchero-title-accent">hoodie</span>
        </h1>
        <p className="perchero-hint">
          <span className="perchero-hint-mouse">
            Pasa el cursor por el perchero · haz clic en una prenda para verla de cerca
          </span>
          <span className="perchero-hint-touch">
            Desliza el perchero · toca una prenda para ver tallas y detalles
          </span>
        </p>
      </div>

      <div
        ref={stageRef}
        className={`perchero-stage ${ready3D ? 'is-ready' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerDragRef.current.dragging = false;
        }}
      >
        <canvas ref={canvasRef} className="perchero-canvas" aria-hidden="true" />

        {/* Hidden sizing reference matching --w */}
        <div ref={rowRef} className="perchero-row">
          <div ref={measureCardRef} className="perchero-measure" aria-hidden="true" />
        </div>

        {/* Clean Skaizz-style bottom switcher + quick open */}
        <div className="perchero-ficha rack-bottom-bar">
          <button
            type="button"
            className="perchero-step-btn"
            onClick={() => goToIndex((activeIndex - 1 + count) % count)}
            aria-label="Prenda anterior"
          >
            <ArrowLeft size={16} />
          </button>

          <div
            role="button"
            tabIndex={0}
            className="perchero-ficha-center"
            onClick={() => onSelectProduct(activeProduct)}
            onKeyDown={(e) => e.key === 'Enter' && onSelectProduct(activeProduct)}
          >
            <span className="perchero-name">{activeProduct.name}</span>
            <span className="perchero-price-row">
              <strong>${activeProduct.priceRegular}</strong>
              <span className="perchero-promo mono">${activeProduct.priceCash} en divisas</span>
              <span className="btn-velvet perchero-open-tag">
                Ver tallas <ArrowUpRight size={13} />
              </span>
            </span>
          </div>

          <button
            type="button"
            className="perchero-step-btn"
            onClick={() => goToIndex((activeIndex + 1) % count)}
            aria-label="Siguiente prenda"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
