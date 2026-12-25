import { useCallback, useEffect, useState } from 'react';
import { BoxBuilderSection } from './components/BoxBuilderSection';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { HeroWaveStage } from './components/HeroWaveStage';
import { IntroSplash } from './components/IntroSplash';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { StorySection } from './components/StorySection';
import { VisitOrderSection } from './components/VisitOrderSection';
import { getCartDetails, type CartItem } from './data/sweetDistrict';

const STORAGE_KEY = 'sweet_district_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry) =>
          entry &&
          typeof entry.cookieId === 'string' &&
          typeof entry.quantity === 'number' &&
          entry.quantity > 0
      )
      .map((entry) => ({
        id: typeof entry.id === 'string' ? entry.id : entry.cookieId,
        cookieId: entry.cookieId,
        quantity: entry.quantity,
        customFlavors: Array.isArray(entry.customFlavors)
          ? entry.customFlavors.filter((f: unknown): f is string => typeof f === 'string')
          : undefined,
      }));
  } catch {
    return [];
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    try {
      return !(
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const handleAdd = useCallback((cookieId: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === cookieId);
      if (existing) {
        return prev.map((item) =>
          item.id === cookieId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: cookieId, cookieId, quantity: 1 }];
    });
  }, []);

  const handleAddCustomBox = useCallback((flavorIds: string[]) => {
    const sorted = [...flavorIds].sort();
    const boxKey = `custom-box:${sorted.join(',')}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === boxKey);
      if (existing) {
        return prev.map((item) =>
          item.id === boxKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: boxKey,
          cookieId: 'caja-distrito-6',
          quantity: 1,
          customFlavors: sorted,
        },
      ];
    });
  }, []);

  const handleUpdateQuantity = useCallback((lineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === lineId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemove = useCallback((lineId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== lineId));
  }, []);

  const handleClear = useCallback(() => {
    setCart([]);
  }, []);

  const { totalCount } = getCartDetails(cart);

  return (
    <div className="min-h-screen bg-[#DDD9CE] text-[#0E2356]">
      {showIntro && <IntroSplash onComplete={() => setShowIntro(false)} />}
      <Navbar cartCount={totalCount} onOpenCart={() => setCartOpen(true)} />

      <main>
        <HeroWaveStage cartCount={totalCount} onOpenCart={() => setCartOpen(true)} />
        <MenuSection
          cart={cart}
          onAdd={handleAdd}
          onUpdateQuantity={handleUpdateQuantity}
        />
        <BoxBuilderSection
          onAddCustomBox={handleAddCustomBox}
          onOpenCart={() => setCartOpen(true)}
        />
        <StorySection />
        <VisitOrderSection cart={cart} onClearCart={handleClear} />
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemove}
        onClear={handleClear}
      />
    </div>
  );
}
