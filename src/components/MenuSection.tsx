import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Cookie,
  Minus,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import {
  CATEGORIES,
  COOKIE_MENU,
  formatPrice,
  type CartItem,
  type CookieCategory,
  type CookieItem,
} from '../data/sweetDistrict';

interface MenuSectionProps {
  cart: CartItem[];
  onAdd: (cookieId: string) => void;
  onUpdateQuantity: (cookieId: string, delta: number) => void;
}

const EASE_EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
const AUTOPLAY_MS = 9000;
const pad2 = (n: number) => String(n).padStart(2, '0');

function wrappedOffset(index: number, current: number, length: number): number {
  if (length <= 1) return 0;
  let d = index - current;
  const half = length / 2;
  while (d > half) d -= length;
  while (d < -half) d += length;
  return d;
}

export function MenuSection({ cart, onAdd, onUpdateQuantity }: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<CookieCategory>('todas');
  const [activeIndex, setActiveIndex] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [autoplay, setAutoplay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [announcement, setAnnouncement] = useState('');
  const [hasEntered, setHasEntered] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const lastInteractionRef = useRef<number>(Date.now());
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const reducedMotionRef = useRef(false);
  const didMountRef = useRef(false);
  const enteredRef = useRef(false);

  const items: CookieItem[] = useMemo(
    () =>
      selectedCategory === 'todas'
        ? COOKIE_MENU
        : COOKIE_MENU.filter((item) => item.category === selectedCategory),
    [selectedCategory]
  );

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const currentCookie = items[safeIndex] ?? COOKIE_MENU[0];
  const prevIndex = items.length > 0 ? (safeIndex - 1 + items.length) % items.length : 0;
  const nextIndex = items.length > 0 ? (safeIndex + 1) % items.length : 0;
  const prevCookie = items[prevIndex] ?? currentCookie;
  const nextCookie = items[nextIndex] ?? currentCookie;

  useEffect(() => {
    try {
      reducedMotionRef.current = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
      if (reducedMotionRef.current) {
        setAutoplay(false);
        enteredRef.current = true;
        setHasEntered(true);
      }
    } catch {
      reducedMotionRef.current = false;
    }
  }, []);

  const triggerTextReveal = useCallback((direction: 1 | -1) => {
    if (reducedMotionRef.current) return;
    const yTitle = direction > 0 ? 45 : -45;
    if (titleRef.current) {
      titleRef.current.querySelectorAll<HTMLElement>('[data-l]').forEach((el, k) => {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          [
            { opacity: 0, transform: `translateY(${yTitle}%)`, filter: 'blur(10px)' },
            { opacity: 1, transform: 'none', filter: 'blur(0px)' },
          ],
          {
            duration: 850,
            delay: Math.min(k * 35, 420),
            easing: EASE_EXPO,
            fill: 'backwards',
          }
        );
      });
    }
    if (statsRef.current) {
      statsRef.current.querySelectorAll<HTMLElement>('[data-v]').forEach((el, k) => {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          [
            { opacity: 0, transform: 'translateY(10px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 650,
            delay: 180 + k * 45,
            easing: EASE_EXPO,
            fill: 'backwards',
          }
        );
      });
    }
  }, []);

  const goTo = useCallback(
    (nextIdx: number, direction?: 1 | -1, userInitiated = true) => {
      if (items.length <= 1) return;
      const target = ((nextIdx % items.length) + items.length) % items.length;
      if (target === safeIndex) return;
      const computedDir: 1 | -1 =
        direction ??
        ((target - safeIndex + items.length) % items.length <= items.length / 2 ? 1 : -1);
      lastInteractionRef.current = Date.now();
      setDir(computedDir);
      setActiveIndex(target);
      if (userInitiated) {
        setAnnouncement(`${items[target].name} · galleta ${target + 1} de ${items.length}`);
      }
    },
    [items, safeIndex]
  );

  const go = useCallback(
    (delta: 1 | -1, userInitiated = true) => {
      goTo(safeIndex + delta, delta, userInitiated);
    },
    [goTo, safeIndex]
  );

  // Trigger WAAPI staggered blur-rise once when Atlas scrolls into view
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec || enteredRef.current) return;
    if (typeof IntersectionObserver === 'undefined') {
      enteredRef.current = true;
      setHasEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !enteredRef.current) {
          enteredRef.current = true;
          setHasEntered(true);
          triggerTextReveal(1);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(sec);
    return () => observer.disconnect();
  }, [triggerTextReveal]);

  // Trigger WAAPI staggered blur-rise whenever active cookie changes after mount
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    triggerTextReveal(dir);
  }, [currentCookie.id, dir, triggerTextReveal]);

  // Autoplay loop (9s idle, pauses on hover, hidden tab, focus, or reduced motion)
  useEffect(() => {
    if (!autoplay || items.length <= 1 || isHovered) return;
    const timer = window.setInterval(() => {
      if (reducedMotionRef.current || document.hidden) return;
      const sec = sectionRef.current;
      if (sec && sec.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) {
        return;
      }
      if (Date.now() - lastInteractionRef.current > AUTOPLAY_MS) {
        go(1, false);
      }
    }, 500);

    const onVisibility = () => {
      if (!document.hidden) lastInteractionRef.current = Date.now();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [autoplay, items.length, isHovered, go]);

  // Keyboard arrows when section is hovered or focused (never hijacking inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const sec = sectionRef.current;
      const within = isHovered || (sec ? sec.contains(document.activeElement) : false);
      if (!within) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [go, isHovered]);

  const handleCategoryChange = (category: CookieCategory) => {
    lastInteractionRef.current = Date.now();
    setSelectedCategory(category);
    setActiveIndex(0);
    setDir(1);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
    lastInteractionRef.current = Date.now();
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1, true);
    }
  };

  const getItemQty = (cookieId: string) =>
    cart.find((entry) => entry.id === cookieId && !entry.customFlavors)?.quantity ?? 0;

  const activeQty = getItemQty(currentCookie.id);
  const st = currentCookie.stats;

  // Derived instrument meter fills
  const popularityFill = Math.min(100, Math.max(10, (st.orderShare / 32) * 100));
  const weightFill = Math.min(100, Math.max(8, (st.weightGrams / 780) * 100));
  const weightRefTick = (130 / 780) * 100;
  const priceFill = Math.min(100, Math.max(10, (currentCookie.price / 45000) * 100));
  const priceRefTick = (8000 / 45000) * 100;

  // Split title into words so each word wraps whole while individual letters animate
  const titleWords = currentCookie.name.toUpperCase().split(' ');
  let letterCounter = 0;

  return (
    <section
      ref={sectionRef}
      id="menu"
      aria-labelledby="menu-heading"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={
        {
          '--cookie-accent': currentCookie.accent,
          '--cookie-glow': `${currentCookie.accent}33`,
        } as React.CSSProperties
      }
      className="relative scroll-mt-16 overflow-x-clip border-t border-[#D2CBBE] bg-[#ECE8DE] py-14 sm:py-16 lg:py-20"
    >
      {/* Subtle live radial glow behind the center cookie tinted by the active cookie accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[44%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-700 sm:h-[620px] sm:w-[620px]"
        style={{
          background:
            'radial-gradient(circle, var(--cookie-glow) 0%, rgba(236,232,222,0) 68%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top bar: section label + category filter + index / autoplay toggle */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-baseline gap-3">
            <h2
              id="menu-heading"
              className="text-sm font-semibold uppercase tracking-[0.14em] text-[#4B556B]"
            >
              Atlas de Galletas
            </h2>
            <span className="text-xs font-semibold tabular-nums text-[#153B96]">
              {pad2(safeIndex + 1)} / {pad2(items.length)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Filtrar galletas por categoría"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-[#DDD9CE] p-1"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCategoryChange(category.id)}
                    className={`min-h-[34px] shrink-0 cursor-pointer whitespace-nowrap rounded-md px-3 py-1 text-xs font-semibold transition-colors duration-150 sm:text-sm ${
                      active
                        ? 'bg-[#153B96] text-[#F5F2EB]'
                        : 'text-[#0E2356] hover:bg-[#F5F2EB]/70'
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  lastInteractionRef.current = Date.now();
                  setAutoplay((prev) => !prev);
                }}
                aria-label={autoplay ? 'Pausar rotación automática' : 'Activar rotación automática'}
                title={autoplay ? 'Pausar rotación' : 'Reanudar rotación'}
                className="inline-flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#C9C1B2] bg-[#F5F2EB] text-[#0E2356] transition-colors duration-150 hover:border-[#153B96] hover:text-[#153B96]"
              >
                {autoplay ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Giant centered display title — Perihelio blur-rise staggered letter reveal */}
        <div className="mt-8 text-center sm:mt-10">
          <h3
            ref={titleRef}
            aria-label={currentCookie.name}
            className="font-display mx-auto max-w-4xl text-balance leading-[0.95] tracking-[-0.01em] text-[#153B96] transition-[text-shadow] duration-700"
            style={{
              fontSize: 'clamp(2.25rem, 6.8vw, 5.5rem)',
              textShadow: '0 10px 36px var(--cookie-glow)',
            }}
          >
            {titleWords.map((word, wIdx) => (
              <span
                key={`${currentCookie.id}-w-${wIdx}`}
                className="inline-block whitespace-nowrap"
              >
                {Array.from(word).map((ch, cIdx) => {
                  const key = `${currentCookie.id}-${wIdx}-${cIdx}`;
                  letterCounter += 1;
                  return (
                    <span
                      key={key}
                      data-l
                      aria-hidden="true"
                      className="inline-block"
                      data-idx={letterCounter}
                    >
                      {ch}
                    </span>
                  );
                })}
                {wIdx < titleWords.length - 1 && (
                  <span aria-hidden="true" className="inline-block">
                    &nbsp;
                  </span>
                )}
              </span>
            ))}
          </h3>

          <p className="mt-2.5 text-xs font-medium tracking-wide text-[#4B556B] sm:text-sm">
            <span>{currentCookie.categoryLabel}</span>
            <span aria-hidden="true"> · </span>
            <span className="tabular-nums">{currentCookie.weight}</span>
            {currentCookie.tag && (
              <>
                <span aria-hidden="true"> · </span>
                <span
                  className="font-semibold transition-colors duration-500"
                  style={{ color: 'var(--cookie-accent)' }}
                >
                  {currentCookie.tag}
                </span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Full-bleed circular cookie carousel stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative mt-6 h-[290px] w-full overflow-hidden sm:h-[360px] lg:mt-4 lg:h-[430px]"
      >
        {items.map((cookie, idx) => {
          const offset = wrappedOffset(idx, safeIndex, items.length);
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const isNeighbor = abs === 1 && items.length > 1;
          const isImgBroken = brokenImages[cookie.id];

          let translateX = '0%';
          let scale = 1;
          let opacity = 1;
          let zIndex = 30;
          let pointerEvents: 'auto' | 'none' = 'auto';

          if (!hasEntered) {
            scale = isCenter ? 0.65 : isNeighbor ? 0.42 : 0.35;
            opacity = 0;
          } else if (isCenter) {
            translateX = '0%';
            scale = 1;
            opacity = 1;
            zIndex = 30;
          } else if (isNeighbor) {
            translateX = offset < 0 ? 'clamp(-760px, -49vw, -195px)' : 'clamp(195px, 49vw, 760px)';
            scale = 0.56;
            opacity = 0.92;
            zIndex = 20;
          } else {
            translateX = offset < 0 ? '-95vw' : '95vw';
            scale = 0.38;
            opacity = 0;
            zIndex = 10;
            pointerEvents = 'none';
          }

          return (
            <button
              key={cookie.id}
              type="button"
              tabIndex={isNeighbor ? 0 : -1}
              aria-hidden={!isCenter && !isNeighbor}
              aria-label={isNeighbor ? `Ver ${cookie.name}` : cookie.name}
              onClick={() => {
                if (isNeighbor) goTo(idx, offset < 0 ? -1 : 1, true);
              }}
              style={{
                transform: hasEntered
                  ? `translate(-50%, -50%) translateX(${translateX}) scale(${scale})`
                  : `translate(-50%, -34%) translateX(${translateX}) scale(${scale})`,
                opacity,
                zIndex,
                pointerEvents,
                transition: reducedMotionRef.current
                  ? 'none'
                  : `transform 900ms ${EASE_EXPO}, opacity 650ms ease, box-shadow 700ms ease`,
                boxShadow: isCenter
                  ? '0 26px 60px -18px var(--cookie-glow), 0 18px 34px -16px rgba(14,35,86,0.28)'
                  : '0 14px 28px -12px rgba(14,35,86,0.2)',
              }}
              className={`group absolute left-1/2 top-1/2 aspect-square w-[250px] overflow-hidden rounded-full border-4 bg-[#E5E0D5] p-0 sm:w-[320px] lg:w-[390px] ${
                isCenter
                  ? 'cursor-default border-[#F5F2EB]'
                  : isNeighbor
                  ? 'cursor-pointer border-[#F5F2EB]/90 hover:brightness-105'
                  : 'border-[#F5F2EB]/50'
              }`}
            >
              {isImgBroken ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#ECE8DE] to-[#DDD9CE] px-6 text-center">
                  <Cookie className="h-10 w-10 text-[#153B96]" aria-hidden="true" />
                  <span className="font-display text-lg text-[#153B96]">{cookie.name}</span>
                </div>
              ) : (
                <img
                  src={cookie.image}
                  alt={cookie.name}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setBrokenImages((prev) => ({ ...prev, [cookie.id]: true }))
                  }
                  className={`h-full w-full object-cover transition-transform duration-500 ${
                    isCenter ? 'group-hover:scale-[1.03]' : ''
                  }`}
                />
              )}
            </button>
          );
        })}

        {/* Desktop side controls mirroring Perihelio's layout */}
        {items.length > 1 && (
          <>
            <div className="pointer-events-none absolute inset-y-0 left-0 right-0 z-30 mx-auto hidden max-w-6xl items-center justify-between px-4 sm:px-6 md:flex lg:px-8">
              {/* Left control */}
              <div className="pointer-events-auto flex flex-col items-start gap-3">
                <button
                  type="button"
                  onClick={() => go(-1, true)}
                  aria-label={`Galleta anterior: ${prevCookie.name}`}
                  className="group flex cursor-pointer flex-col items-start rounded-xl border border-[#D2CBBE]/70 bg-[#F5F2EB]/85 px-3.5 py-2 text-left backdrop-blur-sm transition-colors duration-150 hover:border-[#153B96]/50 hover:bg-[#F5F2EB]"
                >
                  <span className="text-xs font-bold tracking-wider tabular-nums text-[#4B556B]">
                    ← {pad2(prevIndex + 1)}
                  </span>
                  <span className="font-display mt-0.5 max-w-[140px] text-lg leading-tight text-[#0E2356] lg:max-w-[175px] lg:text-xl">
                    {prevCookie.name}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => go(-1, true)}
                  aria-label="Galleta anterior"
                  className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#0E2356]/35 bg-[#F5F2EB]/90 text-[#0E2356] backdrop-blur-sm transition-colors duration-150 hover:border-[#153B96] hover:bg-[#153B96] hover:text-[#F5F2EB]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Right control */}
              <div className="pointer-events-auto flex flex-col items-end gap-3">
                <button
                  type="button"
                  onClick={() => go(1, true)}
                  aria-label={`Galleta siguiente: ${nextCookie.name}`}
                  className="group flex cursor-pointer flex-col items-end rounded-xl border border-[#D2CBBE]/70 bg-[#F5F2EB]/85 px-3.5 py-2 text-right backdrop-blur-sm transition-colors duration-150 hover:border-[#153B96]/50 hover:bg-[#F5F2EB]"
                >
                  <span className="text-xs font-bold tracking-wider tabular-nums text-[#4B556B]">
                    {pad2(nextIndex + 1)} →
                  </span>
                  <span className="font-display mt-0.5 max-w-[140px] text-lg leading-tight text-[#0E2356] lg:max-w-[175px] lg:text-xl">
                    {nextCookie.name}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => go(1, true)}
                  aria-label="Galleta siguiente"
                  className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#0E2356]/35 bg-[#F5F2EB]/90 text-[#0E2356] backdrop-blur-sm transition-colors duration-150 hover:border-[#153B96] hover:bg-[#153B96] hover:text-[#F5F2EB]"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="relative z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Mobile prev/next bar (no collision with the center cookie) */}
        {items.length > 1 && (
          <div className="mt-2 flex items-center justify-between gap-3 md:hidden">
            <button
              type="button"
              onClick={() => go(-1, true)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#0E2356]/30 bg-[#F5F2EB] px-3.5 py-1.5 text-left text-xs font-semibold text-[#0E2356]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="max-w-[105px] truncate">{prevCookie.name}</span>
            </button>

            <button
              type="button"
              onClick={() => go(1, true)}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#0E2356]/30 bg-[#F5F2EB] px-3.5 py-1.5 text-right text-xs font-semibold text-[#0E2356]"
            >
              <span className="max-w-[105px] truncate">{nextCookie.name}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Pill CTA row + concise description */}
        <div className="mt-5 flex flex-col items-center text-center sm:mt-4">
          {activeQty === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(currentCookie.id)}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2.5 rounded-full border bg-[#F5F2EB]/90 px-7 py-3 text-sm font-semibold text-[#0E2356] backdrop-blur-sm transition-colors duration-200 hover:text-[#F5F2EB] sm:text-base"
              style={{
                borderColor: 'var(--cookie-accent)',
                boxShadow: '0 8px 24px -10px var(--cookie-glow)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = currentCookie.accent;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(245, 242, 235, 0.9)';
              }}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Agregar {currentCookie.name} ·{' '}
                <span className="tabular-nums">{formatPrice(currentCookie.price)}</span>
              </span>
            </button>
          ) : (
            <div
              className="inline-flex min-h-[48px] items-center gap-3 rounded-full border bg-[#F5F2EB] px-3 py-1.5"
              style={{ borderColor: 'var(--cookie-accent)' }}
              aria-label={`Cantidad de ${currentCookie.name} en tu pedido`}
            >
              <button
                type="button"
                onClick={() => onUpdateQuantity(currentCookie.id, -1)}
                aria-label={`Quitar una ${currentCookie.name}`}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#0E2356] transition-colors duration-150 hover:bg-[#ECE8DE]"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-sm font-semibold text-[#0E2356] tabular-nums sm:text-base">
                {activeQty} en tu pedido · {formatPrice(currentCookie.price * activeQty)}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(currentCookie.id, 1)}
                aria-label={`Agregar otra ${currentCookie.name}`}
                style={{ backgroundColor: 'var(--cookie-accent)' }}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#F5F2EB] transition-opacity duration-150 hover:opacity-90"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#4B556B] text-balance sm:text-base">
            {currentCookie.description}
          </p>
        </div>

        {/* 6-column Perihelio-style cookie instrument panel */}
        <div
          ref={statsRef}
          className="mt-10 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:mt-12 lg:grid-cols-6 lg:gap-x-7"
        >
          {/* 1 · MÁS PEDIDA — popularity meter */}
          <div className="relative flex min-w-0 flex-col gap-2 border-t border-[#C9C1B2] pt-3.5">
            <span
              aria-hidden="true"
              className="absolute -top-px left-0 h-[2px] w-7 transition-colors duration-700"
              style={{ backgroundColor: 'var(--cookie-accent)' }}
            />
            <span className="text-xs font-medium text-[#4B556B]">Más pedida</span>
            <div data-v className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-3xl leading-none tabular-nums text-[#0E2356] sm:text-4xl">
                #{st.rank}
              </span>
              <span className="text-xs font-semibold tabular-nums text-[#4B556B]">
                {st.orderShare}%
              </span>
            </div>
            <div className="relative flex h-2.5 items-center">
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#0E2356]/12">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${popularityFill}%`,
                    backgroundColor: 'var(--cookie-accent)',
                    transition: `width 900ms ${EASE_EXPO}, background-color 700ms ease`,
                  }}
                />
              </div>
            </div>
            <p data-v className="text-xs leading-snug text-[#4B556B]">
              {st.popularityNote}
            </p>
          </div>

          {/* 2 · PERFIL — 3-segment composition bar (atmosphere analog) */}
          <div className="relative flex min-w-0 flex-col gap-2 border-t border-[#C9C1B2] pt-3.5">
            <span
              aria-hidden="true"
              className="absolute -top-px left-0 h-[2px] w-7 transition-colors duration-700"
              style={{ backgroundColor: 'var(--cookie-accent)' }}
            />
            <span className="text-xs font-medium text-[#4B556B]">Perfil</span>
            <div data-v className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-3xl leading-none tabular-nums text-[#0E2356] sm:text-4xl">
                {st.profile[0][1]}
              </span>
              <span className="text-xs font-semibold text-[#4B556B]">
                % {st.profile[0][0].toLowerCase()}
              </span>
            </div>
            <div className="relative flex h-2.5 items-center">
              <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-[#0E2356]/12">
                {[0, 1, 2].map((segIdx) => {
                  const seg = st.profile[segIdx];
                  const width = seg ? `${seg[1]}%` : '0%';
                  const bg =
                    segIdx === 0
                      ? 'var(--cookie-accent)'
                      : segIdx === 1
                      ? '#0E2356'
                      : 'rgba(14, 35, 86, 0.35)';
                  return (
                    <div
                      key={segIdx}
                      className={`h-full flex-none ${seg && segIdx < 2 ? 'mr-0.5' : ''}`}
                      style={{
                        width,
                        backgroundColor: bg,
                        transition: `width 900ms ${EASE_EXPO}, background-color 700ms ease`,
                      }}
                    />
                  );
                })}
              </div>
            </div>
            <p data-v className="text-xs leading-snug text-[#4B556B]">
              {st.profileNote}
            </p>
          </div>

          {/* 3 · RELLENO — creaminess/cacao meter */}
          <div className="relative flex min-w-0 flex-col gap-2 border-t border-[#C9C1B2] pt-3.5">
            <span
              aria-hidden="true"
              className="absolute -top-px left-0 h-[2px] w-7 transition-colors duration-700"
              style={{ backgroundColor: 'var(--cookie-accent)' }}
            />
            <span className="text-xs font-medium text-[#4B556B]">Relleno</span>
            <div data-v className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-display text-3xl leading-none tabular-nums text-[#0E2356] sm:text-4xl">
                {st.fillingValue}
              </span>
              <span className="text-xs font-semibold text-[#4B556B]">{st.fillingUnit}</span>
            </div>
            <div className="relative flex h-2.5 items-center">
              <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#0E2356]/12">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${st.fillingPct}%`,
                    backgroundColor: 'var(--cookie-accent)',
                    transition: `width 900ms ${EASE_EXPO}, background-color 700ms ease`,
                  }}
                />
              </div>
            </div>
            <p data-v className="text-xs leading-snug text-[#4B556B]">
              {st.fillingNote}
            </p>
          </div>

          {/* 4 · DULZOR — 5 circular dots (moons analog) */}
          <div className="relative flex min-w-0 flex-col gap-2 border-t border-[#C9C1B2] pt-3.5">
            <span
              aria-hidden="true"
              className="absolute -top-px left-0 h-[2px] w-7 transition-colors duration-700"
              style={{ backgroundColor: 'var(--cookie-accent)' }}
            />
            <span className="text-xs font-medium text-[#4B556B]">Dulzor</span>
            <div data-v className="flex items-baseline gap-1 whitespace-nowrap">
              <span className="font-display text-3xl leading-none tabular-nums text-[#0E2356] sm:text-4xl">
                {st.sweetness}
              </span>
              <span className="text-xs font-semibold tabular-nums text-[#4B556B]">/ 5</span>
            </div>
            <div className="flex h-2.5 items-center gap-1.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, dotIdx) => {
                const filled = dotIdx < st.sweetness;
                return (
                  <span
                    key={dotIdx}
                    className="h-2.5 w-2.5 rounded-full border transition-colors duration-700"
                    style={{
                      backgroundColor: filled ? 'var(--cookie-accent)' : 'transparent',
                      borderColor: filled ? 'var(--cookie-accent)' : 'rgba(14, 35, 86, 0.35)',
                    }}
                  />
                );
              })}
            </div>
            <p data-v className="text-xs leading-snug text-[#4B556B]">
              {st.sweetnessNote}
            </p>
          </div>

          {/* 5 · GRAMAJE — weight meter with 130 g reference tick */}
          <div className="relative flex min-w-0 flex-col gap-2 border-t border-[#C9C1B2] pt-3.5">
            <span
              aria-hidden="true"
              className="absolute -top-px left-0 h-[2px] w-7 transition-colors duration-700"
              style={{ backgroundColor: 'var(--cookie-accent)' }}
            />
            <span className="text-xs font-medium text-[#4B556B]">Gramaje</span>
            <div data-v className="flex items-baseline gap-1 whitespace-nowrap">
              <span className="font-display text-3xl leading-none tabular-nums text-[#0E2356] sm:text-4xl">
                {st.weightGrams}
              </span>
              <span className="text-xs font-semibold text-[#4B556B]">g</span>
            </div>
            <div className="relative flex h-2.5 items-center">
              <div className="relative h-1.5 w-full rounded-full bg-[#0E2356]/12">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${weightFill}%`,
                    backgroundColor: 'var(--cookie-accent)',
                    transition: `width 900ms ${EASE_EXPO}, background-color 700ms ease`,
                  }}
                />
                <span
                  title="Referencia individual: 130 g"
                  className="absolute -top-[2px] h-2.5 w-[2px] bg-[#0E2356]"
                  style={{ left: `${weightRefTick}%` }}
                />
              </div>
            </div>
            <p data-v className="text-xs leading-snug text-[#4B556B]">
              {st.weightNote}
            </p>
          </div>

          {/* 6 · PRECIO — price meter with $8.000 reference tick */}
          <div className="relative flex min-w-0 flex-col gap-2 border-t border-[#C9C1B2] pt-3.5">
            <span
              aria-hidden="true"
              className="absolute -top-px left-0 h-[2px] w-7 transition-colors duration-700"
              style={{ backgroundColor: 'var(--cookie-accent)' }}
            />
            <span className="text-xs font-medium text-[#4B556B]">Precio</span>
            <div data-v className="flex items-baseline gap-1 whitespace-nowrap">
              <span className="font-display text-2xl leading-none tabular-nums text-[#0E2356] sm:text-3xl">
                {formatPrice(currentCookie.price)}
              </span>
            </div>
            <div className="relative flex h-2.5 items-center">
              <div className="relative h-1.5 w-full rounded-full bg-[#0E2356]/12">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    width: `${priceFill}%`,
                    backgroundColor: 'var(--cookie-accent)',
                    transition: `width 900ms ${EASE_EXPO}, background-color 700ms ease`,
                  }}
                />
                <span
                  title="Precio individual: $8.000"
                  className="absolute -top-[2px] h-2.5 w-[2px] bg-[#0E2356]"
                  style={{ left: `${priceRefTick}%` }}
                />
              </div>
            </div>
            <p data-v className="text-xs leading-snug text-[#4B556B]">
              {st.priceNote}
            </p>
          </div>
        </div>
      </div>

      {/* Screen-reader live announcement for user switches only */}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
