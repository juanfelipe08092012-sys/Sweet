import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#menu', label: 'Menú' },
  { href: '#arma-tu-caja', label: 'Arma tu caja' },
  { href: '#historia', label: 'Historia' },
  { href: '#visitanos', label: 'Visítanos' },
  { href: '#pedidos', label: 'Pedidos' },
];

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D2CBBE] bg-[#F5F2EB]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark in video display typography */}
        <a
          href="#inicio"
          onClick={() => setMobileOpen(false)}
          className="font-display shrink-0 whitespace-nowrap text-xl text-[#153B96] transition-colors duration-150 hover:text-[#0F2D74] sm:text-2xl"
        >
          Sweet District
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap border-b-2 border-transparent py-1 text-sm font-medium text-[#0E2356] transition-colors duration-150 hover:border-[#153B96] hover:text-[#153B96]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#153B96] px-4 py-2 text-sm font-semibold text-[#F5F2EB] transition-colors duration-150 hover:bg-[#0F2D74]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pedido{cartCount > 0 ? ` (${cartCount})` : ''}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#D2CBBE] text-[#0E2356] transition-colors duration-150 hover:bg-[#ECE8DE] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Navegación móvil"
          className="border-t border-[#D2CBBE] bg-[#F5F2EB] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E4DED1]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center text-base font-medium text-[#0E2356] transition-colors duration-150 hover:text-[#153B96]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
