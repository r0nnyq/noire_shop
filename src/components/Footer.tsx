import type { NavSection } from '../types/store';

interface FooterProps {
  onNavigate: (section: NavSection) => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
}

export function Footer({ onNavigate, onOpenCart, onOpenAccount }: FooterProps) {
  return (
    <footer className="border-t border-[#222227] bg-[#08080A]">
      <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="text-lg font-medium uppercase tracking-[0.28em] text-white cursor-pointer"
            >
              NOIRÉ
            </button>
            <p className="mt-1.5 text-[12px] text-[#8A8A93]">
              Москва, Столешников пер., 11 · support@noire-wear.com
            </p>
          </div>

          <nav aria-label="Ссылки в подвале" className="flex flex-wrap items-center gap-x-7 gap-y-2.5">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A2A2AA] transition-colors hover:text-white whitespace-nowrap cursor-pointer"
            >
              Каталог
            </button>
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A2A2AA] transition-colors hover:text-white whitespace-nowrap cursor-pointer"
            >
              Коллекции
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A2A2AA] transition-colors hover:text-white whitespace-nowrap cursor-pointer"
            >
              О бренде
            </button>
            <button
              type="button"
              onClick={onOpenAccount}
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A2A2AA] transition-colors hover:text-white whitespace-nowrap cursor-pointer"
            >
              Заказы
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A2A2AA] transition-colors hover:text-white whitespace-nowrap cursor-pointer"
            >
              Корзина
            </button>
          </nav>

          <p className="text-[12px] text-[#76767F] whitespace-nowrap">© 2026 NOIRÉ</p>
        </div>
      </div>
    </footer>
  );
}
