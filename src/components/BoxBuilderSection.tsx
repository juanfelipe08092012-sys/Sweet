import { useState } from 'react';
import { Check, Cookie, Minus, Plus, Shuffle, Trash2, X } from 'lucide-react';
import {
  BOX_PRICE,
  BOX_SIZE,
  formatPrice,
  INDIVIDUAL_COOKIES,
} from '../data/sweetDistrict';

interface BoxBuilderSectionProps {
  onAddCustomBox: (flavorIds: string[]) => void;
  onOpenCart: () => void;
}

const SINGLE_TOTAL = BOX_SIZE * 8000;
const SAVINGS = SINGLE_TOTAL - BOX_PRICE;

export function BoxBuilderSection({
  onAddCustomBox,
  onOpenCart,
}: BoxBuilderSectionProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [addedFeedback, setAddedFeedback] = useState(false);

  const remaining = BOX_SIZE - selected.length;
  const isFull = selected.length === BOX_SIZE;

  const countOf = (cookieId: string) =>
    selected.filter((id) => id === cookieId).length;

  const addFlavor = (cookieId: string) => {
    if (selected.length >= BOX_SIZE) return;
    setSelected((prev) => [...prev, cookieId]);
    if (addedFeedback) setAddedFeedback(false);
  };

  const removeLastFlavor = (cookieId: string) => {
    setSelected((prev) => {
      const idx = prev.lastIndexOf(cookieId);
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
    if (addedFeedback) setAddedFeedback(false);
  };

  const removeSlot = (slotIndex: number) => {
    setSelected((prev) => prev.filter((_, idx) => idx !== slotIndex));
    if (addedFeedback) setAddedFeedback(false);
  };

  const fillAssorted = () => {
    setSelected((prev) => {
      const next = [...prev];
      const pool = INDIVIDUAL_COOKIES.map((c) => c.id);
      let cursor = 0;
      while (next.length < BOX_SIZE) {
        // Prefer flavors with the lowest count currently in the box for a balanced mix
        const sorted = [...pool].sort((a, b) => {
          const ca = next.filter((id) => id === a).length;
          const cb = next.filter((id) => id === b).length;
          return ca - cb;
        });
        const pick = sorted[cursor % Math.min(2, sorted.length)];
        next.push(pick);
        cursor += 1;
      }
      return next;
    });
    if (addedFeedback) setAddedFeedback(false);
  };

  const clearBox = () => {
    setSelected([]);
    if (addedFeedback) setAddedFeedback(false);
  };

  const handleConfirmBox = () => {
    if (!isFull) return;
    onAddCustomBox(selected);
    setSelected([]);
    setAddedFeedback(true);
  };

  return (
    <section
      id="arma-tu-caja"
      className="scroll-mt-16 border-t border-[#D2CBBE] bg-[#F5F2EB] py-16 sm:py-20 lg:py-24"
      aria-labelledby="box-builder-heading"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2
              id="box-builder-heading"
              className="font-display text-3xl leading-tight text-[#153B96] text-balance sm:text-4xl"
            >
              Arma tu caja
            </h2>
            <p className="mt-2 text-base text-[#4B556B]">
              Combina <span className="font-semibold text-[#0E2356]">6 galletas de 130 g</span>{' '}
              como prefieras entre todos nuestros sabores y ahorra{' '}
              <span className="font-semibold tabular-nums text-[#153B96]">
                {formatPrice(SAVINGS)}
              </span>
              .
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={fillAssorted}
              disabled={isFull}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#D2CBBE] bg-[#ECE8DE] px-3.5 py-2 text-sm font-medium text-[#0E2356] transition-colors duration-150 hover:bg-[#DDD9CE] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Shuffle className="h-4 w-4 text-[#153B96]" aria-hidden="true" />
              <span>Llenar surtida</span>
            </button>
            {selected.length > 0 && (
              <button
                type="button"
                onClick={clearBox}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#D2CBBE] px-3.5 py-2 text-sm font-medium text-[#4B556B] transition-colors duration-150 hover:bg-[#ECE8DE] hover:text-[#0E2356]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Vaciar</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left: Flavor picker list */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {INDIVIDUAL_COOKIES.map((cookie) => {
              const count = countOf(cookie.id);
              const imgFailed = brokenImages[cookie.id];
              return (
                <div
                  key={cookie.id}
                  className={`flex items-center gap-3.5 rounded-xl border p-3 transition-colors duration-150 ${
                    count > 0
                      ? 'border-[#153B96] bg-[#ECE8DE]/75'
                      : 'border-[#D2CBBE] bg-[#ECE8DE]/45 hover:bg-[#ECE8DE]/80'
                  }`}
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#D2CBBE] bg-[#E5E0D5]">
                    {imgFailed ? (
                      <div className="flex h-full w-full items-center justify-center text-[#153B96]">
                        <Cookie className="h-6 w-6" aria-hidden="true" />
                      </div>
                    ) : (
                      <img
                        src={cookie.image}
                        alt={cookie.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [cookie.id]: true }))
                        }
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-[#0E2356]">{cookie.name}</h3>
                    <p className="mt-0.5 text-xs text-[#4B556B] tabular-nums">
                      {cookie.categoryLabel} · {cookie.weight}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {count > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => removeLastFlavor(cookie.id)}
                          aria-label={`Quitar una ${cookie.name} de la caja`}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#153B96] bg-[#F5F2EB] text-[#153B96] transition-colors duration-150 hover:bg-[#153B96]/10"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[1.5rem] text-center text-sm font-bold tabular-nums text-[#0E2356]">
                          {count}
                        </span>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => addFlavor(cookie.id)}
                      disabled={isFull}
                      aria-label={`Agregar ${cookie.name} a la caja`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md bg-[#153B96] text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74] disabled:cursor-not-allowed disabled:bg-[#9BA8C7]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Open 6-slot visual box tray */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-xl border border-[#D2CBBE] bg-[#ECE8DE] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl text-[#0E2356]">Tu caja de 6</h3>
                <span className="text-sm font-semibold tabular-nums text-[#153B96]">
                  {selected.length} / {BOX_SIZE}
                </span>
              </div>

              {/* Clean progress bar */}
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#DDD9CE]">
                <div
                  className="h-full rounded-full bg-[#153B96] transition-all duration-200"
                  style={{ width: `${(selected.length / BOX_SIZE) * 100}%` }}
                />
              </div>

              {/* 3x2 compartment tray */}
              <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg border border-[#C9C1B2] bg-[#F5F2EB] p-3">
                {Array.from({ length: BOX_SIZE }).map((_, slotIdx) => {
                  const flavorId = selected[slotIdx];
                  const cookie = flavorId
                    ? INDIVIDUAL_COOKIES.find((c) => c.id === flavorId)
                    : undefined;

                  if (!cookie) {
                    return (
                      <div
                        key={slotIdx}
                        className="flex aspect-square flex-col items-center justify-center rounded-lg border border-dashed border-[#C9C1B2] bg-[#ECE8DE]/50 text-center"
                      >
                        <span className="text-xs font-medium tabular-nums text-[#4B556B]/70">
                          {slotIdx + 1}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`${cookie.id}-${slotIdx}`}
                      className="group relative aspect-square overflow-hidden rounded-lg border border-[#D2CBBE] bg-[#E5E0D5]"
                    >
                      <img
                        src={cookie.image}
                        alt={cookie.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeSlot(slotIdx)}
                        aria-label={`Quitar ${cookie.name} del espacio ${slotIdx + 1}`}
                        className="absolute right-1 top-1 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-[#0E2356]/85 text-[#F5F2EB] transition-colors duration-150 hover:bg-[#153B96]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0E2356]/85 via-[#0E2356]/45 to-transparent px-1.5 pb-1 pt-4">
                        <p className="truncate text-[11px] font-medium leading-tight text-[#F5F2EB]">
                          {cookie.name}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Price summary */}
              <div className="mt-5 flex items-baseline justify-between border-t border-[#D2CBBE] pt-4">
                <div>
                  <p className="text-sm font-medium text-[#0E2356]">Precio caja armada</p>
                  <p className="text-xs text-[#4B556B]">
                    <span className="line-through tabular-nums">{formatPrice(SINGLE_TOTAL)}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-semibold text-[#153B96] tabular-nums">
                      Ahorras {formatPrice(SAVINGS)}
                    </span>
                  </p>
                </div>
                <span className="text-2xl font-bold tabular-nums text-[#0E2356]">
                  {formatPrice(BOX_PRICE)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleConfirmBox}
                disabled={!isFull}
                className="mt-4 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#153B96] px-5 py-2.5 text-sm font-semibold text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74] disabled:cursor-not-allowed disabled:bg-[#9BA8C7]"
              >
                {isFull
                  ? `Agregar caja al pedido (${formatPrice(BOX_PRICE)})`
                  : `Elige ${remaining} ${remaining === 1 ? 'galleta más' : 'galletas más'}`}
              </button>

              {addedFeedback && (
                <div
                  role="status"
                  className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#153B96]/25 bg-[#F5F2EB] px-3.5 py-2.5 text-sm text-[#0E2356]"
                >
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Check className="h-4 w-4 text-[#153B96]" aria-hidden="true" />
                    Caja agregada a tu pedido
                  </span>
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="cursor-pointer font-semibold text-[#153B96] underline-offset-2 hover:underline"
                  >
                    Ver carrito
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
