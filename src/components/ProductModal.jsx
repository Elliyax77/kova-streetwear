import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler, ShoppingBag, Check } from 'lucide-react';
import { SIZE_GUIDE } from '../data/products';
import './ProductModal.css';

export default function ProductModal({ product, onClose, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstAvailable = product.sizes.find((s) => s.stock > 0);
    setSelectedSize(firstAvailable ? firstAvailable.size : null);
    setShowGuide(false);
    setAddedFeedback(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  const handleAdd = () => {
    if (!product || !selectedSize || product.soldOut) return;
    onAddToCart(product, selectedSize);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 550);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="pmodal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <motion.div
            className="pmodal-panel"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="pmodal-close"
              onClick={onClose}
              aria-label="Cerrar detalle"
            >
              <X size={20} />
            </button>

            <div className="pmodal-grid">
              <div className="pmodal-media">
                {product.badge && (
                  <span
                    className={`garment-badge mono ${
                      product.soldOut
                        ? 'is-dark'
                        : product.badge === 'NEW'
                          ? 'is-accent'
                          : 'is-neutral'
                    }`}
                  >
                    {product.badge}
                  </span>
                )}
                <img src={product.image} alt={product.name} className="pmodal-img" />
              </div>

              <div className="pmodal-body">
                <span className="pmodal-specs mono">
                  {product.categoryLabel} · {product.color} · {product.gsm}
                </span>
                <h2 className="pmodal-title">{product.name}</h2>

                <div className="pmodal-prices">
                  <span className="pmodal-price-reg">${product.priceRegular}</span>
                  <span className="pmodal-price-cash mono">
                    ${product.priceCash} en divisas
                  </span>
                </div>

                <p className="pmodal-desc">{product.description}</p>

                {/* Size Selector */}
                <div className="pmodal-sizes-block">
                  <div className="pmodal-sizes-head">
                    <span className="pmodal-sizes-label">
                      Talla {selectedSize ? `· ${selectedSize}` : ''}
                    </span>
                    <button
                      type="button"
                      className="pmodal-guide-toggle"
                      onClick={() => setShowGuide((v) => !v)}
                    >
                      <Ruler size={14} />
                      <span>{showGuide ? 'Ocultar guía' : 'Guía de tallas'}</span>
                    </button>
                  </div>

                  <div className="pmodal-sizes-grid">
                    {product.sizes.map((s) => {
                      const out = s.stock === 0;
                      const active = selectedSize === s.size;
                      return (
                        <button
                          key={s.size}
                          type="button"
                          disabled={out}
                          className={`pmodal-size-btn mono ${active ? 'is-active' : ''}`}
                          onClick={() => setSelectedSize(s.size)}
                        >
                          <span>{s.size}</span>
                          {!out && s.stock <= 2 && (
                            <span className="pmodal-low-stock">Últimas {s.stock}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {showGuide && (
                    <div className="pmodal-guide-table">
                      <div className="guide-row guide-head mono">
                        <span>Talla</span>
                        <span>Pecho</span>
                        <span>Largo</span>
                        <span>Hombro</span>
                      </div>
                      {SIZE_GUIDE.map((row) => (
                        <div key={row.size} className="guide-row mono">
                          <strong>{row.size}</strong>
                          <span>{row.chest}</span>
                          <span>{row.length}</span>
                          <span>{row.shoulder}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pmodal-actions">
                  <button
                    type="button"
                    className="btn-ink pmodal-add-btn"
                    disabled={product.soldOut || !selectedSize}
                    onClick={handleAdd}
                  >
                    {product.soldOut ? (
                      <span>Agotado temporalmente</span>
                    ) : addedFeedback ? (
                      <>
                        <Check size={17} />
                        <span>Agregado a tu bolsa</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={17} />
                        <span>
                          Agregar a la bolsa — ${product.priceRegular}
                        </span>
                      </>
                    )}
                  </button>
                  <p className="pmodal-note">
                    Corte {product.fit}. Envíos nacionales con MRW, Zoom y Tealca · Delivery en Valencia.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
