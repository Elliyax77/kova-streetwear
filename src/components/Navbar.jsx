import React, { useState, useEffect } from 'react';
import { Menu, X, Search, ShoppingBag } from 'lucide-react';
import { BRAND } from '../data/products';
import './Navbar.css';

export default function Navbar({ cartCount, onOpenCart, searchQuery, onSearchChange }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Drop 04', href: '#perchero' },
    { label: 'Catálogo', href: '#catalogo' },
    { label: 'Lookbook', href: '#lookbook' },
    { label: 'Info', href: '#footer' },
  ];

  const handleLinkClick = (href) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`kova-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="wrap kova-nav-inner">
        {/* Left: Desktop links / Mobile menu button */}
        <div className="kova-nav-left">
          <button
            type="button"
            className="kova-icon-btn kova-menu-btn"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav className="kova-desktop-links" aria-label="Principal">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="kova-nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Center: Brand Wordmark */}
        <a
          href="#perchero"
          className="kova-wordmark"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          {BRAND.name}
          <span className="kova-wordmark-dot" aria-hidden="true" />
        </a>

        {/* Right: Search + Bag */}
        <div className="kova-nav-right">
          <button
            type="button"
            className={`kova-icon-btn ${searchOpen ? 'is-active' : ''}`}
            aria-label="Buscar prenda"
            onClick={() => {
              setSearchOpen((v) => !v);
              if (searchOpen && searchQuery) onSearchChange('');
            }}
          >
            <Search size={19} />
          </button>

          <button
            type="button"
            className={`kova-bag-btn ${cartCount > 0 ? 'has-items' : ''}`}
            onClick={onOpenCart}
            aria-label={`Abrir bolsa, ${cartCount} prendas`}
          >
            <ShoppingBag size={16} />
            <span className="mono">BAG ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Expandable search strip */}
      {searchOpen && (
        <div className="kova-search-bar">
          <div className="wrap kova-search-inner">
            <Search size={17} className="kova-search-icon" />
            <input
              type="text"
              className="kova-search-input"
              placeholder="Buscar hoodie, crewneck, tee, vinotinto..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (e.target.value.trim()) {
                  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                className="kova-search-clear"
                onClick={() => onSearchChange('')}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile menu dropdown */}
      {menuOpen && (
        <div className="kova-mobile-menu">
          <div className="wrap kova-mobile-menu-inner">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="kova-mobile-link"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.href);
                }}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
