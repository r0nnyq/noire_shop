import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { NavSection } from '../types/store';

interface HeaderProps {
  activeSection: NavSection;
  cartCount: number;
  wishlistCount: number;
  onNavigate: (section: NavSection) => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'home', label: 'Главная' },
  { id: 'shop', label: 'Каталог' },
  { id: 'collections', label: 'Коллекции' },
  { id: 'about', label: 'О бренде' },
];

export function Header({
  activeSection,
  cartCount,
  wishlistCount,
  onNavigate,
  onOpenSearch,
  onOpenAccount,
  onOpenCart,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const isTransparent = activeSection === 'home' && !scrolled && !mobileMenuOpen;

  const handleSelectSection = (section: NavSection) => {
    setMobileMenuOpen(false);
    onNavigate(section);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
          isTransparent
            ? 'border-b border-transparent bg-gradient-to-b from-[#09090B]/85 to-transparent'
            : 'border-b border-[#222227] bg-[#0A0A0C]/95 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto grid h-16 max-w-[1320px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8 md:h-[74px] md:gap-8 lg:px-12">
          {/* Left Zone: Desktop navigation / Mobile menu toggle */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Открыть меню навигации"
              className="flex h-11 w-11 -ml-2 items-center justify-center text-white/90 transition-colors hover:text-white md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>

            <nav aria-label="Основная навигация" className="hidden md:flex items-center gap-7 lg:gap-9">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative py-2 text-[11px] font-medium uppercase tracking-[0.16em] whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      isActive ? 'text-white' : 'text-[#A8A8B0] hover:text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-px bg-white"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Center Zone: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => handleSelectSection('home')}
            className="text-xl font-medium uppercase tracking-[0.3em] text-white whitespace-nowrap shrink-0 pl-[0.3em] transition-opacity hover:opacity-85 sm:text-2xl cursor-pointer"
          >
            NOIRÉ
          </button>

          {/* Right Zone: Functional store utilities */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Поиск по каталогу"
              className="flex h-11 w-10 items-center justify-center text-white/85 transition-colors hover:text-white cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={`Личный кабинет и избранное${wishlistCount > 0 ? ` (${wishlistCount})` : ''}`}
              className="relative hidden sm:flex h-11 w-10 items-center justify-center text-white/85 transition-colors hover:text-white cursor-pointer"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-2 flex h-4 min-w-4 items-center justify-center bg-[#2D2D34] px-1 text-[9px] font-semibold text-white tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Корзина (${cartCount})`}
              className="relative flex h-11 w-10 items-center justify-center text-white/90 transition-colors hover:text-white cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span className="absolute right-0 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-white/85 px-1 text-[9px] font-bold text-[#0A0A0C] tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-out navigation menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Навигация"
        >
          <button
            type="button"
            aria-label="Закрыть меню"
            onClick={() => setMobileMenuOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative z-10 flex h-full w-4/5 max-w-xs flex-col border-r border-[#242429] bg-[#0B0B0D] px-6 py-5">
            <div className="flex items-center justify-between border-b border-[#222227] pb-4">
              <span className="text-lg font-medium uppercase tracking-[0.28em] text-white">
                NOIRÉ
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Закрыть меню"
                className="flex h-11 w-11 -mr-2 items-center justify-center text-white/80 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <nav className="mt-6 flex flex-col divide-y divide-[#1C1C21]">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    className={`flex h-13 items-center justify-between text-left text-xs font-medium uppercase tracking-[0.2em] cursor-pointer ${
                      isActive ? 'text-white' : 'text-[#9B9BA3] hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="h-px w-5 bg-white" aria-hidden="true" />}
                  </button>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-[#222227] pt-5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAccount();
                }}
                className="flex h-12 w-full items-center justify-center gap-2.5 border border-[#34343C] text-[11px] font-medium uppercase tracking-[0.18em] text-white hover:border-white transition-colors cursor-pointer"
              >
                <User className="h-4 w-4" strokeWidth={1.5} />
                <span>Кабинет{wishlistCount > 0 ? ` (${wishlistCount})` : ''}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
