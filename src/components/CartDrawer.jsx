import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowUpRight } from 'lucide-react';
import { BRAND } from '../data/products';
import './CartDrawer.css';

const DELIVERY_OPTIONS = [
  { id: 'delivery-valencia', label: 'Delivery en Valencia' },
  { id: 'pickup', label: 'Pick-up en tienda' },
  { id: 'envio-nacional', label: 'Envío nacional (MRW / Zoom / Tealca)' },
];

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const [customerName, setCustomerName] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState(DELIVERY_OPTIONS[0].id);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  const totalRegular = items.reduce((sum, item) => sum + item.priceRegular * item.qty, 0);
  const totalCash = items.reduce((sum, item) => sum + item.priceCash * item.qty, 0);
  const totalUnits = items.reduce((sum, item) => sum + item.qty, 0);

  const handleCheckoutWhatsApp = () => {
    if (items.length === 0) return;

    const deliveryLabel =
      DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod)?.label || DELIVERY_OPTIONS[0].label;

    const productLines = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name}\n   Talla: ${item.size} | Cant: ${item.qty} | $${item.priceRegular * item.qty} ($${item.priceCash * item.qty} divisas)`
      )
      .join('\n');

    const lines = [
      `Hola ${BRAND.name}, quiero confirmar mi pedido del ${BRAND.drop}:`,
      '',
      ...(customerName.trim() ? [`Cliente: ${customerName.trim()}`] : []),
      `Entrega: ${deliveryLabel}`,
      '',
      'PRENDAS:',
      productLines,
      '',
      `Total regular: $${totalRegular}`,
      `Total en divisas: $${totalCash}`,
      '',
      'Quedo atento para confirmar disponibilidad y pago.',
    ];

    const url = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <motion.aside
            className="cart-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Tu bolsa de compras"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cart-head">
              <div className="cart-head-title">
                <ShoppingBag size={18} />
                <h2>Tu bolsa</h2>
                <span className="cart-head-count mono">({totalUnits})</span>
              </div>
              <button
                type="button"
                className="kova-icon-btn"
                onClick={onClose}
                aria-label="Cerrar bolsa"
              >
                <X size={20} />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="cart-empty">
                <ShoppingBag size={36} strokeWidth={1.5} className="cart-empty-icon" />
                <p className="cart-empty-title">Tu bolsa está vacía</p>
                <p className="cart-empty-sub">
                  Explora el perchero o el catálogo del Drop 04 y elige tu talla.
                </p>
                <button type="button" className="btn-ink" onClick={onClose}>
                  Explorar prendas
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items-list">
                  {items.map((item) => (
                    <div key={`${item.id}-${item.size}`} className="cart-item">
                      <div className="cart-item-thumb">
                        <img src={item.image} alt={item.name} />
                      </div>

                      <div className="cart-item-info">
                        <div className="cart-item-top">
                          <div>
                            <h3 className="cart-item-name">{item.name}</h3>
                            <span className="cart-item-size mono">
                              Talla {item.size} · {item.color}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="cart-remove-btn"
                            onClick={() => onRemoveItem(item.id, item.size)}
                            aria-label={`Quitar ${item.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="cart-item-bottom">
                          <div className="cart-qty">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, item.size, -1)}
                              aria-label="Reducir cantidad"
                            >
                              <Minus size={13} />
                            </button>
                            <span className="mono">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, item.size, 1)}
                              aria-label="Aumentar cantidad"
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <div className="cart-item-price">
                            <span>${item.priceRegular * item.qty}</span>
                            <small className="mono">${item.priceCash * item.qty} div.</small>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-checkout">
                  <div className="cart-form-row">
                    <label htmlFor="kova-cart-name" className="cart-field-label">
                      Tu nombre (opcional)
                    </label>
                    <input
                      id="kova-cart-name"
                      type="text"
                      className="cart-input"
                      placeholder="Ej. Andrés Pérez"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>

                  <div className="cart-form-row">
                    <span className="cart-field-label">Método de entrega</span>
                    <div className="cart-delivery-pills">
                      {DELIVERY_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`cart-delivery-btn ${
                            deliveryMethod === opt.id ? 'is-active' : ''
                          }`}
                          onClick={() => setDeliveryMethod(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="cart-totals">
                    <div className="cart-total-row">
                      <span>Total regular</span>
                      <strong>${totalRegular}</strong>
                    </div>
                    <div className="cart-total-row is-cash">
                      <span>Pagando en divisas</span>
                      <strong className="mono">${totalCash}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-ink cart-wa-btn"
                    onClick={handleCheckoutWhatsApp}
                  >
                    <span>Finalizar pedido por WhatsApp</span>
                    <ArrowUpRight size={17} />
                  </button>

                  <button
                    type="button"
                    className="cart-clear-link"
                    onClick={onClearCart}
                  >
                    Vaciar bolsa
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
