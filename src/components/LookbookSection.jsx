import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import './LookbookSection.css';

export default function LookbookSection({ onExplore }) {
  return (
    <section id="lookbook" className="lookbook-section">
      <div className="wrap">
        <div className="lookbook-grid">
          <div className="lookbook-photo-wrap">
            <img
              src="/lookbook-drop04-duo.webp"
              alt="KOVA Drop 04 — OUT OF ORBIT Vinotinto y KOVA Bubble Puff Black"
              className="lookbook-photo"
              loading="lazy"
            />
            <span className="lookbook-tag mono">EDITORIAL · DROP 04</span>
          </div>

          <div className="lookbook-copy">
            <span className="lookbook-kicker mono">MANIFIESTO · DROP 04</span>
            <h2 className="lookbook-title">
              Algodón pesado.
              <br />
              Silueta arquitectónica.
            </h2>
            <p className="lookbook-text">
              Cada pieza de KOVA está confeccionada en lotes pequeños con French Terry de 480 GSM y estampados de alto relieve. Sin restocks masivos — solo peso, caída y estructura que duran años.
            </p>

            <div className="lookbook-stats">
              <div>
                <span className="stat-val mono">480 GSM</span>
                <span className="stat-label">French Terry pesado</span>
              </div>
              <div>
                <span className="stat-val mono">24 – 48H</span>
                <span className="stat-label">Envíos a toda Venezuela</span>
              </div>
            </div>

            <div>
              <button type="button" className="btn-ink" onClick={onExplore}>
                <span>Explorar el catálogo</span>
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
