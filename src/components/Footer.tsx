import { STORE_INFO } from '../data/sweetDistrict';

export function Footer() {
  return (
    <footer className="border-t border-[#D2CBBE] bg-[#ECE8DE]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <a href="#inicio" className="font-display text-2xl text-[#153B96]">
            Sweet District
          </a>
          <p className="mt-1 text-sm text-[#4B556B]">
            Galletas artesanales horneadas calientes cada día.
          </p>
        </div>

        <nav aria-label="Enlaces de pie de página" className="flex flex-wrap items-center gap-6">
          <a href="#menu" className="text-sm font-medium text-[#0E2356] hover:text-[#153B96]">
            Menú
          </a>
          <a href="#arma-tu-caja" className="text-sm font-medium text-[#0E2356] hover:text-[#153B96]">
            Arma tu caja
          </a>
          <a href="#historia" className="text-sm font-medium text-[#0E2356] hover:text-[#153B96]">
            Historia
          </a>
          <a href="#visitanos" className="text-sm font-medium text-[#0E2356] hover:text-[#153B96]">
            Visítanos
          </a>
          <a href="#pedidos" className="text-sm font-medium text-[#0E2356] hover:text-[#153B96]">
            Pedidos
          </a>
        </nav>

        <p className="text-xs text-[#4B556B]">
          © {new Date().getFullYear()} Sweet District · {STORE_INFO.addressLine1}
        </p>
      </div>
    </footer>
  );
}
