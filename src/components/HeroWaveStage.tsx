import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeftRight } from 'lucide-react';
import { SWEET_DISTRICT_VIDEOS } from '../data/sweetDistrict';

type WaveSide = 'none' | 'left' | 'right';

interface HeroWaveStageProps {
  onOpenCart: () => void;
  cartCount: number;
}

const EASE_EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
const HERO_TITLE = 'Galletas artesanales horneadas calientes cada día';

export function HeroWaveStage({ onOpenCart, cartCount }: HeroWaveStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const heroStripRef = useRef<HTMLDivElement | null>(null);
  const leftVideoRef = useRef<HTMLVideoElement | null>(null);
  const rightVideoRef = useRef<HTMLVideoElement | null>(null);
  const activeSideRef = useRef<WaveSide>('none');
  const reducedMotionRef = useRef(false);

  const [visibleSide, setVisibleSide] = useState<'left' | 'right'>('left');
  const [hasInteracted, setHasInteracted] = useState(false);
  const [stageReady, setStageReady] = useState(false);

  useEffect(() => {
    try {
      reducedMotionRef.current = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch {
      reducedMotionRef.current = false;
    }

    if (reducedMotionRef.current) {
      setStageReady(true);
    }

    const leftEl = leftVideoRef.current;
    const rightEl = rightVideoRef.current;
    [leftEl, rightEl].forEach((el) => {
      if (!el) return;
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
        // Ignore seek errors before metadata is ready
      }
    });

    if (leftEl && leftEl.readyState >= 2) {
      setStageReady(true);
    }

    // Guard timeout so stage fades in promptly even on slow connections
    const readyGuard = window.setTimeout(() => {
      setStageReady(true);
    }, 600);

    // Perihelio §9b copy entrance driver (fonts.ready + 500ms guard -> double rAF -> WAAPI -> remove .anim)
    let cancelled = false;
    const html = document.documentElement;

    const runEntrance = async () => {
      if (!html.classList.contains('anim') || reducedMotionRef.current) {
        html.classList.remove('anim');
        return;
      }
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((resolve) => window.setTimeout(resolve, 500)),
        ]);
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
        if (cancelled) return;

        heroTitleRef.current
          ?.querySelectorAll<HTMLElement>('[data-entrance-l]')
          .forEach((el, k) => {
            el.animate(
              [
                {
                  opacity: 0,
                  transform: 'translateY(45%)',
                  filter: 'blur(12px)',
                },
                {
                  opacity: 1,
                  transform: 'none',
                  filter: 'blur(0px)',
                },
              ],
              {
                duration: 900,
                delay: Math.min(k * 24, 650),
                easing: EASE_EXPO,
                fill: 'backwards',
              }
            );
          });

        heroStripRef.current
          ?.querySelectorAll<HTMLElement>('[data-entrance-v]')
          .forEach((el, k) => {
            el.animate(
              [
                { opacity: 0, transform: 'translateY(10px)' },
                { opacity: 1, transform: 'none' },
              ],
              {
                duration: 700,
                delay: 300 + k * 60,
                easing: EASE_EXPO,
                fill: 'backwards',
              }
            );
          });
      } finally {
        html.classList.remove('anim');
      }
    };

    void runEntrance();

    return () => {
      cancelled = true;
      window.clearTimeout(readyGuard);
      html.classList.remove('anim');
    };
  }, []);

  const playSide = useCallback((side: 'left' | 'right', forceReplay = false) => {
    if (!forceReplay && activeSideRef.current === side) return;
    activeSideRef.current = side;
    setVisibleSide(side);
    setHasInteracted(true);

    const incoming = side === 'left' ? leftVideoRef.current : rightVideoRef.current;
    const outgoing = side === 'left' ? rightVideoRef.current : leftVideoRef.current;

    if (outgoing) {
      outgoing.pause();
      try {
        outgoing.currentTime = 0;
      } catch {
        // Ignore if metadata is not ready yet
      }
    }

    if (incoming) {
      try {
        incoming.currentTime = 0;
      } catch {
        // Ignore if metadata is not ready yet
      }
      const playPromise = incoming.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay may be blocked before first user gesture
        });
      }
    }
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotionRef.current || e.pointerType !== 'mouse') return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0) return;

      const ratio = (e.clientX - rect.left) / rect.width;
      // Small dead-zone around the center prevents rapid flapping on the seam
      if (ratio >= 0.47 && ratio <= 0.53) return;
      const nextSide: 'left' | 'right' = ratio < 0.5 ? 'left' : 'right';
      playSide(nextSide, false);
    },
    [playSide]
  );

  const handleStageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reducedMotionRef.current) return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0) return;

      const nextSide: 'left' | 'right' = e.clientX - rect.left < rect.width / 2 ? 'left' : 'right';
      playSide(nextSide, true);
    },
    [playSide]
  );

  return (
    <section
      id="inicio"
      className="flex flex-col bg-[#DDD9CE]"
      aria-label="Sweet District inicio interactivo"
    >
      {/* Dual-video interactive canvas — stage fades in per Perihelio §9a; both videos remain opacity:1 and swap via z-index */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onClick={handleStageClick}
        className={`relative h-[52vh] min-h-[300px] w-full cursor-pointer overflow-hidden bg-[#DDD9CE] transition-opacity duration-[1400ms] ease-out sm:h-[62vh] lg:h-[calc(100vh-180px)] lg:max-h-[680px] ${
          stageReady ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <video
          ref={leftVideoRef}
          src={SWEET_DISTRICT_VIDEOS.left}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedData={() => setStageReady(true)}
          onCanPlay={() => setStageReady(true)}
          className={`absolute inset-0 h-full w-full object-contain object-center opacity-100 md:object-cover ${
            visibleSide === 'left' ? 'z-20' : 'z-10'
          }`}
        />
        <video
          ref={rightVideoRef}
          src={SWEET_DISTRICT_VIDEOS.right}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-contain object-center opacity-100 md:object-cover ${
            visibleSide === 'right' ? 'z-20' : 'z-10'
          }`}
        />

        {/* Subtle interaction cue pinned at bottom edge of the video canvas */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-4 transition-opacity duration-300 ${
            hasInteracted ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <p className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#0E2356]/80">
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#153B96]" aria-hidden="true" />
            <span className="hidden md:inline">
              Mueve el cursor de izquierda a derecha para saludar
            </span>
            <span className="md:hidden">Toca izquierda o derecha para saludar</span>
          </p>
        </div>
      </div>

      {/* Grounded hero action strip — keeps mascot and 3D wordmark completely unobstructed */}
      <div ref={heroStripRef} className="border-y border-[#D2CBBE] bg-[#F5F2EB]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="max-w-xl">
            <h1
              ref={heroTitleRef}
              aria-label={HERO_TITLE}
              className="font-display text-2xl leading-tight text-[#153B96] text-balance sm:text-3xl"
            >
              {HERO_TITLE.split(' ').map((word, wIdx, words) => (
                <span key={`hw-${wIdx}`} className="inline-block whitespace-nowrap">
                  {Array.from(word).map((ch, cIdx) => (
                    <span
                      key={`hl-${wIdx}-${cIdx}`}
                      data-entrance-l
                      aria-hidden="true"
                      className="inline-block"
                    >
                      {ch}
                    </span>
                  ))}
                  {wIdx < words.length - 1 && (
                    <span aria-hidden="true" className="inline-block">
                      &nbsp;
                    </span>
                  )}
                </span>
              ))}
            </h1>
            <p
              data-entrance-v
              className="mt-1 text-sm text-[#4B556B] sm:text-base"
            >
              Masa madurada 24 horas en frío · Mantequilla avellanada · Recoger o domicilio
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href="#menu"
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#153B96] px-5 py-2.5 text-sm font-semibold text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74]"
            >
              <span>Explorar menú</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            {cartCount > 0 ? (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center whitespace-nowrap rounded-lg border border-[#153B96] bg-transparent px-5 py-2.5 text-sm font-semibold text-[#153B96] transition-colors duration-150 hover:bg-[#153B96]/10"
              >
                {`Ver pedido (${cartCount})`}
              </button>
            ) : (
              <a
                href="#arma-tu-caja"
                className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-lg border border-[#153B96] bg-transparent px-5 py-2.5 text-sm font-semibold text-[#153B96] transition-colors duration-150 hover:bg-[#153B96]/10"
              >
                Armar mi caja
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
