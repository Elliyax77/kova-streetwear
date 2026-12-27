import React from 'react';
import { ArrowRight } from 'lucide-react';
import './DropMarqueeBanner.css';

const TICKER_ITEMS = [
  'DROP 04 · EDICIÓN LIMITADA',
  '480 GSM FRENCH TERRY',
  'HASTA 20% OFF EN DIVISAS',
  'CORTE BOXY ARQUITECTÓNICO',
  'DELIVERY EN VALENCIA',
  'ENVÍOS 24–48H VENEZUELA',
  'SIN RESTOCKS MASIVOS',
];

export default function DropMarqueeBanner({ rackProducts = [], onSelectProduct, onExplore }) {
  // Duplicate items so CSS translateX(-50%) loops seamlessly with zero jump
  const tickerTrack = [...TICKER_ITEMS, ...TICKER_ITEMS];
  const showcaseProducts = rackProducts.slice(0, 8);
  const carouselTrack = [...showcaseProducts, ...showcaseProducts];

  return (
    <section className="drop-strip-section" aria-label="Destacados Drop 04">
      {/* Full-bleed unstoppable crimson velvet marquee ribbon */}
      <div className="drop-ribbon" aria-hidden="true">
        <div className="drop-ribbon-track">
          {tickerTrack.map((text, idx) => (
            <span key={`${text}-${idx}`} className="drop-ribbon-item mono">
              <span>{text}</span>
              <span className="drop-ribbon-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* Main editorial sand card with infinite floating garment carousel */}
      <div className="wrap drop-banner-wrap">
        <div className="drop-banner-card">
          <div className="drop-banner-copy">
            <span className="drop-banner-kicker mono">KOVA CLUB · DROP 04</span>
            <h2 className="drop-banner-title">
              Hasta <span className="drop-banner-accent">20% OFF</span>
              <br />
              pagando en divisas
            </h2>
            <p className="drop-banner-sub">
              Prendas de alto gramaje confeccionadas en lotes pequeños. Envíos a toda Venezuela con MRW, Zoom y Tealca.
            </p>
            <div className="drop-banner-actions">
              <button type="button" className="btn-velvet drop-banner-cta" onClick={onExplore}>
                <span>Ver prendas</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="drop-carousel-viewport" aria-label="Carrusel de piezas Drop 04">
            <div className="drop-carousel-track">
              {carouselTrack.map((prod, idx) => (
                <button
                  key={`${prod.id}-${idx}`}
                  type="button"
                  className="drop-carousel-tile"
                  onClick={() => onSelectProduct && onSelectProduct(prod)}
                  title={`${prod.name} — $${prod.priceCash} en divisas`}
                >
                  <div className="drop-tile-img-wrap">
                    <img src={prod.image} alt={prod.name} loading="lazy" />
                  </div>
                  <span className="drop-tile-price mono">${prod.priceCash} div.</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
