import React from 'react';
import { CATEGORIES } from '../data/products';
import './CatalogGrid.css';

export default function CatalogGrid({
  products,
  activeCategory,
  onSelectCategory,
  onlyAvailable,
  onToggleAvailable,
  onSelectProduct,
  onQuickAdd,
  searchQuery,
}) {
  return (
    <section id="catalogo" className="catalog-section">
      <div className="wrap">
        <div className="catalog-top">
          <div>
            <span className="catalog-kicker mono">COLECCIÓN ACTUAL · 04</span>
            <h2 className="catalog-heading">Catálogo</h2>
          </div>

          <div className="catalog-controls">
            <div className="catalog-pills" role="tablist" aria-label="Filtrar por categoría">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  className={`cat-pill ${activeCategory === cat.id ? 'is-active' : ''}`}
                  onClick={() => onSelectCategory(cat.id)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <label className="catalog-stock-toggle">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => onToggleAvailable(e.target.checked)}
              />
              <span>Solo disponibles</span>
            </label>
          </div>
        </div>

        {searchQuery.trim() && (
          <p className="catalog-search-note">
            Mostrando resultados para <strong>“{searchQuery}”</strong> ({products.length})
          </p>
        )}

        {products.length === 0 ? (
          <div className="catalog-empty">
            <p>No encontramos prendas con ese filtro.</p>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                onSelectCategory('all');
                onToggleAvailable(false);
              }}
            >
              Ver toda la colección
            </button>
          </div>
        ) : (
          <div className="catalog-grid">
            {products.map((product) => {
              const isSoldOut = Boolean(product.soldOut);
              return (
                <article
                  key={product.id}
                  className={`garment-card ${isSoldOut ? 'is-soldout' : ''}`}
                >
                  <div
                    className="garment-media"
                    onClick={() => onSelectProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onSelectProduct(product)}
                  >
                    {product.badge && (
                      <span
                        className={`garment-badge mono ${
                          isSoldOut
                            ? 'is-dark'
                            : product.badge === 'NEW'
                              ? 'is-accent'
                              : 'is-neutral'
                        }`}
                      >
                        {product.badge}
                      </span>
                    )}

                    <img
                      src={product.image}
                      alt={product.name}
                      className="garment-img"
                      loading="lazy"
                    />

                    {/* Desktop hover quick-add size bar */}
                    {!isSoldOut && (
                      <div
                        className="garment-quickbar"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="quickbar-label mono">AGREGAR TALLA</span>
                        <div className="quickbar-sizes">
                          {product.sizes.map((s) => (
                            <button
                              key={s.size}
                              type="button"
                              disabled={s.stock === 0}
                              className="quickbar-size-btn mono"
                              onClick={() => onQuickAdd(product, s.size)}
                              title={s.stock === 0 ? `Talla ${s.size} agotada` : `Agregar talla ${s.size}`}
                            >
                              {s.size}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="garment-info" onClick={() => onSelectProduct(product)}>
                    <div className="garment-meta-row mono">
                      <span>{product.color}</span>
                      <span>{product.gsm}</span>
                    </div>
                    <h3 className="garment-name">{product.name}</h3>
                    <div className="garment-prices">
                      <span className="garment-price-reg">${product.priceRegular}</span>
                      <span className="garment-price-cash mono">
                        ${product.priceCash} divisas
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
