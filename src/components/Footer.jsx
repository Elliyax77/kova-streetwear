import React from 'react';
import { BRAND } from '../data/products';
import './Footer.css';

export default function Footer() {
  return (
    <footer id="footer" className="kova-footer">
      <div className="wrap kova-footer-grid">
        <div className="kova-footer-brand">
          <div className="kova-footer-wordmark">
            {BRAND.name}
            <span className="kova-wordmark-dot" aria-hidden="true" />
          </div>
          <p className="kova-footer-desc">
            Streetwear contemporáneo de alto gramaje. Producción limitada desde {BRAND.city} con envíos a todo el país.
          </p>
        </div>

        <div className="kova-footer-col">
          <span className="kova-footer-label mono">NAVEGACIÓN</span>
          <a href="#perchero">El Perchero</a>
          <a href="#catalogo">Catálogo Drop 04</a>
          <a href="#lookbook">Lookbook</a>
        </div>

        <div className="kova-footer-col">
          <span className="kova-footer-label mono">ENTREGAS Y PAGOS</span>
          <span>Delivery en Valencia</span>
          <span>Envíos MRW · Zoom · Tealca</span>
          <span>Zelle · Pago Móvil · Divisas</span>
        </div>
      </div>

      <div className="wrap kova-footer-bottom">
        <span>© {new Date().getFullYear()} {BRAND.name} Club. Tienda concepto para portafolio.</span>
        <span>
          Diseño y desarrollo por{' '}
          <a
            href="https://www.instagram.com/unleash_ia"
            target="_blank"
            rel="noopener noreferrer"
          >
            Unleash AI
          </a>
        </span>
      </div>
    </footer>
  );
}
