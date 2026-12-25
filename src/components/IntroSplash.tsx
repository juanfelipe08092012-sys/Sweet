import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Cookie } from 'lucide-react';
import { COOKIE_MENU, type CookieItem } from '../data/sweetDistrict';

interface IntroSplashProps {
  onComplete: () => void;
}

const EASE_EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';
const AUTO_EXIT_MS = 3200;
const EXIT_FADE_MS = 650;
const TITLE_WORDS = ['SWEET', 'DISTRICT'];

const findCookie = (id: string, fallbackIdx: number): CookieItem =>
  COOKIE_MENU.find((item) => item.id === id) ?? COOKIE_MENU[fallbackIdx] ?? COOKIE_MENU[0];

const INTRO_COOKIES = {
  center: findCookie('choco-sal', 0),
  left: findCookie('oreo-cream', 5),
  right: findCookie('kinder-bueno', 6),
  farLeft: findCookie('red-velvet', 1),
  farRight: findCookie('mm-arequipe', 4),
};

export function IntroSplash({ onComplete }: IntroSplashProps) {
  const [assembled, setAssembled] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const exitingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const autoTimerRef = useRef<number | null>(null);

  const triggerExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setExiting(true);
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    exitTimerRef.current = window.setTimeout(() => {
      onComplete();
    }, EXIT_FADE_MS);
  }, [onComplete]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let cancelled = false;
    const html = document.documentElement;

    const runEntrance = async () => {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((resolve) => window.setTimeout(resolve, 450)),
        ]);
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
        if (cancelled) return;

        // 1 · Start stage assembly: center rises/grows -> ±1 -> ±2 -> halos kindle
        setAssembled(true);

        // 2 · Exact Perihelio §9b staggered blur-rise title letters
        titleRef.current
          ?.querySelectorAll<HTMLElement>('[data-intro-l]')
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
                delay: k * 42,
                easing: EASE_EXPO,
                fill: 'backwards',
              }
            );
          });

        // 3 · Exact Perihelio §9b staggered values rise
        statsRef.current
          ?.querySelectorAll<HTMLElement>('[data-intro-v]')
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

    autoTimerRef.current = window.setTimeout(() => {
      triggerExit();
    }, AUTO_EXIT_MS);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      html.classList.remove('anim');
      window.removeEventListener('keydown', onKeyDown);
      if (autoTimerRef.current !== null) window.clearTimeout(autoTimerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, [triggerExit]);

  const renderCookieDisc = (cookie: CookieItem, className: string, style: React.CSSProperties) => {
    const broken = brokenImages[cookie.id];
    return (
      <div
        aria-hidden="true"
        style={style}
        className={`pointer-events-none aspect-square overflow-hidden rounded-full border-4 border-[#F5F2EB] bg-[#E5E0D5] ${className}`}
      >
        {broken ? (
          <div className="flex h-full w-full items-center justify-center bg-[#ECE8DE]">
            <Cookie className="h-12 w-12 text-[#153B96]" />
          </div>
        ) : (
          <img
            src={cookie.image}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBrokenImages((prev) => ({ ...prev, [cookie.id]: true }))}
            className="h-full w-full object-cover"
          />
        )}
      </div>
    );
  };

  let letterIdx = 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bienvenida Sweet District"
      onClick={triggerExit}
      style={{
        transition: `opacity ${EXIT_FADE_MS}ms ease`,
      }}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-between overflow-hidden bg-[#ECE8DE] text-[#0E2356] select-none ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Warm radial halo kindling behind the center cookie (Perihelio §9a) */}
      <div
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle, rgba(232,148,40,0.42) 0%, rgba(184,90,20,0.18) 38%, rgba(236,232,222,0) 70%)',
          transition: 'opacity 1400ms ease, transform 1400ms cubic-bezier(0.16, 1, 0.3, 1)',
          opacity: assembled ? 1 : 0,
          transform: assembled ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -40%) scale(0.55)',
        }}
        className="pointer-events-none absolute left-1/2 top-[68%] h-[520px] w-[520px] rounded-full sm:h-[760px] sm:w-[760px] lg:h-[920px] lg:w-[920px]"
      />

      {/* Quiet top bar mirroring Perihelio's header (visible from first paint) */}
      <div className="relative z-30 flex w-full max-w-6xl items-center justify-between px-5 pt-6 sm:px-8 sm:pt-7">
        <span className="font-display text-lg text-[#153B96] sm:text-xl">Sweet District</span>
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4B556B]">
          Atlas · 08 sabores
        </span>
      </div>

      {/* Giant centered uppercase display title — Perihelio §9b blur-rise letters */}
      <div className="relative z-30 mt-2 flex flex-col items-center px-4 text-center sm:mt-4">
        <h1
          ref={titleRef}
          aria-label="Sweet District"
          className="font-display uppercase leading-[0.9] tracking-[0.01em] text-[#153B96]"
          style={{
            fontSize: 'clamp(2.85rem, 11vw, 9.5rem)',
            textShadow: '0 14px 44px rgba(232, 148, 40, 0.34)',
          }}
        >
          {TITLE_WORDS.map((word, wIdx) => (
            <span key={word} className="inline-block whitespace-nowrap">
              {Array.from(word).map((ch) => {
                const current = letterIdx++;
                return (
                  <span
                    key={`${word}-${current}`}
                    data-intro-l
                    aria-hidden="true"
                    className={`inline-block ${assembled ? 'opacity-100' : 'opacity-0'}`}
                  >
                    {ch}
                  </span>
                );
              })}
              {wIdx < TITLE_WORDS.length - 1 && (
                <span aria-hidden="true" className="inline-block">
                  &nbsp;
                </span>
              )}
            </span>
          ))}
        </h1>
      </div>

      {/* Center-out orbital cookie assembly (Perihelio §9a: center rises from below & grows -> ±1 -> ±2) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {/* Far-left outer body (±2) */}
        {renderCookieDisc(
          INTRO_COOKIES.farLeft,
          'absolute left-[-12%] top-[54%] hidden w-[210px] sm:block lg:left-[-5%] lg:w-[270px]',
          {
            boxShadow: '0 16px 36px -14px rgba(164,36,59,0.28)',
            opacity: assembled ? 0.55 : 0,
            transform: assembled
              ? 'translate(-50%, -50%) scale(0.76) rotate(-14deg)'
              : 'translate(-20%, -35%) scale(0.05) rotate(-42deg)',
            transition: `transform 1250ms ${EASE_EXPO} 380ms, opacity 900ms ease 380ms`,
          }
        )}

        {/* Far-right outer body (±2) */}
        {renderCookieDisc(
          INTRO_COOKIES.farRight,
          'absolute right-[-12%] top-[54%] hidden w-[210px] sm:block lg:right-[-5%] lg:w-[270px]',
          {
            boxShadow: '0 16px 36px -14px rgba(217,119,6,0.28)',
            opacity: assembled ? 0.55 : 0,
            transform: assembled
              ? 'translate(50%, -50%) scale(0.76) rotate(14deg)'
              : 'translate(20%, -35%) scale(0.05) rotate(42deg)',
            transition: `transform 1250ms ${EASE_EXPO} 420ms, opacity 900ms ease 420ms`,
          }
        )}

        {/* Left neighbor (±1) */}
        {renderCookieDisc(
          INTRO_COOKIES.left,
          'absolute left-[1%] top-[58%] w-[155px] sm:left-[6%] sm:top-[56%] sm:w-[225px] lg:left-[12%] lg:w-[290px]',
          {
            boxShadow: '0 22px 46px -16px rgba(14,35,86,0.32)',
            opacity: assembled ? 0.94 : 0,
            transform: assembled
              ? 'translate(-35%, -50%) scale(1) rotate(-8deg)'
              : 'translate(10%, -25%) scale(0.05) rotate(-32deg)',
            transition: `transform 1150ms ${EASE_EXPO} 200ms, opacity 800ms ease 200ms`,
          }
        )}

        {/* Right neighbor (±1) */}
        {renderCookieDisc(
          INTRO_COOKIES.right,
          'absolute right-[1%] top-[58%] w-[155px] sm:right-[6%] sm:top-[56%] sm:w-[225px] lg:right-[12%] lg:w-[290px]',
          {
            boxShadow: '0 22px 46px -16px rgba(139,90,43,0.34)',
            opacity: assembled ? 0.94 : 0,
            transform: assembled
              ? 'translate(35%, -50%) scale(1) rotate(8deg)'
              : 'translate(-10%, -25%) scale(0.05) rotate(32deg)',
            transition: `transform 1150ms ${EASE_EXPO} 240ms, opacity 800ms ease 240ms`,
          }
        )}

        {/* Center hero body — starts deep below and rises into place with spin kick */}
        {renderCookieDisc(
          INTRO_COOKIES.center,
          'absolute bottom-0 left-1/2 z-20 w-[300px] sm:w-[410px] lg:w-[500px]',
          {
            boxShadow:
              '0 32px 72px -18px rgba(184,90,20,0.45), 0 18px 36px -14px rgba(14,35,86,0.3)',
            opacity: assembled ? 1 : 0,
            transform: assembled
              ? 'translate(-50%, 34%) scale(1) rotate(0deg)'
              : 'translate(-50%, 115%) scale(0.08) rotate(-28deg)',
            transition: `transform 1250ms ${EASE_EXPO}, opacity 900ms ease`,
          }
        )}
      </div>

      {/* Bottom scrim so the stats & pill CTA stay crystal clear over the center cookie */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[40%] bg-gradient-to-t from-[#ECE8DE]/95 via-[#ECE8DE]/75 to-transparent"
      />

      {/* Bottom dock: glass pill CTA + 3-column Perihelio-timed instrument strip */}
      <div className="relative z-30 flex w-full max-w-4xl flex-col items-center gap-6 px-5 pb-7 sm:px-8 sm:pb-10">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            triggerExit();
          }}
          className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border border-[#153B96] bg-[#F5F2EB]/85 px-7 py-2.5 text-sm font-semibold text-[#0E2356] backdrop-blur-md transition-colors duration-200 hover:bg-[#153B96] hover:text-[#F5F2EB] sm:text-base"
        >
          <span>Entrar a Sweet District</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div
          ref={statsRef}
          className="grid w-full grid-cols-3 gap-4 border-t border-[#0E2356]/15 pt-4 sm:gap-8"
        >
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-[#4B556B] sm:text-xs">Más pedida</span>
            <span
              data-intro-v
              className={`font-display text-2xl leading-none tabular-nums text-[#0E2356] sm:text-3xl ${
                assembled ? 'opacity-100' : 'opacity-0'
              }`}
            >
              #1 Choco
            </span>
          </div>
          <div className="flex flex-col gap-1 border-l border-[#0E2356]/15 pl-4 sm:pl-6">
            <span className="text-[11px] font-medium text-[#4B556B] sm:text-xs">Horneado</span>
            <span
              data-intro-v
              className={`font-display text-2xl leading-none tabular-nums text-[#0E2356] sm:text-3xl ${
                assembled ? 'opacity-100' : 'opacity-0'
              }`}
            >
              130 g
            </span>
          </div>
          <div className="flex flex-col gap-1 border-l border-[#0E2356]/15 pl-4 sm:pl-6">
            <span className="text-[11px] font-medium text-[#4B556B] sm:text-xs">Maduración</span>
            <span
              data-intro-v
              className={`font-display text-2xl leading-none tabular-nums text-[#0E2356] sm:text-3xl ${
                assembled ? 'opacity-100' : 'opacity-0'
              }`}
            >
              24 h
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
