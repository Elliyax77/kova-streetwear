import React, { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { PRODUCTS } from './data/products';
import Navbar from './components/Navbar';
import HeroRack from './components/HeroRack';
import DropMarqueeBanner from './components/DropMarqueeBanner';
import CatalogGrid from './components/CatalogGrid';
import LookbookSection from './components/LookbookSection';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import Footer from './components/Footer';

export default function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [toast, setToast] = useState(null);

  const rackProducts = useMemo(() => PRODUCTS.filter((p) => p.inRack), []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      if (onlyAvailable && p.soldOut) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.name} ${p.color} ${p.categoryLabel} ${p.gsm}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCategory, onlyAvailable, searchQuery]);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => {
      setToast((curr) => (curr === text ? null : curr));
    }, 2400);
  };

  const handleAddToCart = (product, size) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.id === product.id && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          color: product.color,
          image: product.image,
          priceRegular: product.priceRegular,
          priceCash: product.priceCash,
          size,
          qty: 1,
        },
      ];
    });
    showToast(`${product.shortName} (${size}) agregado a tu bolsa`);
  };

  const handleUpdateQty = (id, size, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (id, size) => {
    setCartItems((prev) => prev.filter((item) => !(item.id === id && item.size === size)));
  };

  const totalUnits = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="kova-app">
      {/* Global micro-fiber SVG filter for plush velvet button edges (keeps text crisp) */}
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter id="velvet-fuzz" x="-14%" y="-20%" width="128%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.52"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <Navbar
        cartCount={totalUnits}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main>
        <HeroRack
          rackProducts={rackProducts}
          onSelectProduct={(product) => setSelectedProduct(product)}
        />

        <DropMarqueeBanner
          rackProducts={rackProducts}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onExplore={() => {
            document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <CatalogGrid
          products={filteredProducts}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          onlyAvailable={onlyAvailable}
          onToggleAvailable={setOnlyAvailable}
          onSelectProduct={(product) => setSelectedProduct(product)}
          onQuickAdd={handleAddToCart}
          searchQuery={searchQuery}
        />

        <LookbookSection
          onExplore={() => {
            document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      </main>

      <Footer />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              bottom: '20px',
              left: '16px',
              right: '16px',
              margin: '0 auto',
              width: 'fit-content',
              maxWidth: 'calc(100vw - 32px)',
              zIndex: 140,
              background: '#111111',
              color: '#f7f6f3',
              padding: '12px 18px',
              borderRadius: '999px',
              fontSize: '0.84rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 14px 32px rgba(0,0,0,0.22)',
            }}
          >
            <Check size={15} />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
