import { useEffect } from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  formatPrice,
  getCartDetails,
  type CartItem,
} from '../data/sweetDistrict';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (cookieId: string, delta: number) => void;
  onRemove: (cookieId: string) => void;
  onClear: () => void;
}

export function CartDrawer({
  open,
  cart,
  onClose,
  onUpdateQuantity,
  onRemove,
  onClear,
}: CartDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const { rows, totalCount, subtotal } = getCartDetails(cart);
  const whatsappUrl = buildWhatsAppUrl(cart);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar panel de pedido"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-[#0E2356]/40 backdrop-blur-[1px]"
      />

      {/* Drawer panel */}
      <aside className="relative flex h-full w-full max-w-md flex-col border-l border-[#D2CBBE] bg-[#F5F2EB] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D2CBBE] px-5 py-4">
          <div>
            <h2 id="cart-drawer-title" className="font-display text-2xl text-[#153B96]">
              Tu pedido
            </h2>
            <p className="text-xs font-medium text-[#4B556B] tabular-nums">
              {totalCount === 0
                ? 'Aún no hay galletas seleccionadas'
                : `${totalCount} ${totalCount === 1 ? 'artículo' : 'artículos'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#D2CBBE] text-[#0E2356] transition-colors duration-150 hover:bg-[#ECE8DE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {rows.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-[#153B96]/60" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-[#0E2356]">Tu caja está vacía</p>
              <p className="mt-1 max-w-xs text-sm text-[#4B556B]">
                Explora nuestro menú y agrega tus sabores favoritos para armar tu pedido.
              </p>
              <a
                href="#menu"
                onClick={onClose}
                className="mt-6 inline-flex min-h-[44px] items-center rounded-lg bg-[#153B96] px-5 py-2.5 text-sm font-semibold text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74]"
              >
                Ver menú de galletas
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-[#E4DED1]">
              {rows.map(({ id, cookie, quantity, lineTotal, customSummary }) => (
                <li key={id} className="flex gap-4 py-4">
                  <img
                    src={cookie.image}
                    alt={customSummary ? 'Caja personalizada x6' : cookie.name}
                    referrerPolicy="no-referrer"
                    className="h-20 w-24 shrink-0 rounded-lg border border-[#D2CBBE] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#0E2356]">
                          {customSummary ? 'Caja personalizada x6' : cookie.name}
                        </h3>
                        <p className="text-xs text-[#4B556B] tabular-nums">
                          {formatPrice(cookie.price)} c/u
                        </p>
                        {customSummary && (
                          <p className="mt-1 text-xs leading-snug text-[#4B556B]">
                            {customSummary}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(id)}
                        aria-label={`Eliminar ${customSummary ? 'caja personalizada' : cookie.name}`}
                        className="cursor-pointer rounded p-1 text-[#4B556B] transition-colors duration-150 hover:bg-[#ECE8DE] hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-md border border-[#D2CBBE] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(id, -1)}
                          aria-label={`Disminuir ${customSummary ? 'caja personalizada' : cookie.name}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#0E2356] hover:bg-[#ECE8DE]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[1.75rem] text-center text-xs font-bold tabular-nums text-[#0E2356]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(id, 1)}
                          aria-label={`Aumentar ${customSummary ? 'caja personalizada' : cookie.name}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[#0E2356] hover:bg-[#ECE8DE]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-bold tabular-nums text-[#0E2356]">
                        {formatPrice(lineTotal)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {rows.length > 0 && (
          <div className="border-t border-[#D2CBBE] bg-[#ECE8DE] px-5 py-4">
            <div className="flex items-center justify-between text-base font-bold text-[#0E2356]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-[#4B556B]">
              El costo de envío se confirma al coordinar la entrega por WhatsApp.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#153B96] px-4 py-2.5 text-sm font-semibold text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Enviar pedido por WhatsApp</span>
              </a>

              <a
                href="#pedidos"
                onClick={onClose}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#153B96] bg-transparent px-4 py-2.5 text-sm font-semibold text-[#153B96] transition-colors duration-150 hover:bg-[#153B96]/10"
              >
                Completar en el formulario
              </a>

              <button
                type="button"
                onClick={onClear}
                className="mt-1 cursor-pointer self-center text-xs font-medium text-[#4B556B] underline-offset-2 hover:text-[#0E2356] hover:underline"
              >
                Vaciar pedido
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
