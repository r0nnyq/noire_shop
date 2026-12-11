import { ArrowRight, Gem, Globe, Lock, RefreshCw } from 'lucide-react';
import { CATEGORY_OPTIONS, HERO_IMAGE, PRODUCTS } from '../data/products';
import type { Product, ProductCategory } from '../types/store';
import { NewsletterBar } from './NewsletterBar';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  wishlistIds: string[];
  subscribedEmail: string | null;
  onShopNow: () => void;
  onSelectCategory: (category: Exclude<ProductCategory, 'all'>) => void;
  onSelectProduct: (product: Product, colorId: string) => void;
  onQuickAdd: (product: Product, colorId: string, size: string) => void;
  onToggleWishlist: (productId: string) => void;
  onSubscribe: (email: string) => void;
  onCopyPromo: () => void;
}

const TRUST_ITEMS = [
  {
    icon: Gem,
    title: 'Премиальное качество',
    subtitle: 'Материалы высшего класса',
  },
  {
    icon: Globe,
    title: 'Доставка по миру',
    subtitle: 'Быстрая и надёжная отправка',
  },
  {
    icon: Lock,
    title: 'Безопасная оплата',
    subtitle: '100% защита платежей',
  },
  {
    icon: RefreshCw,
    title: 'Лёгкий возврат',
    subtitle: 'Возврат в течение 14 дней',
  },
] as const;

export function HomeView({
  wishlistIds,
  subscribedEmail,
  onShopNow,
  onSelectCategory,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
  onSubscribe,
  onCopyPromo,
}: HomeViewProps) {
  const featuredProducts = PRODUCTS.filter((item) => item.featured);
  const categories = CATEGORY_OPTIONS.filter(
    (cat): cat is { id: Exclude<ProductCategory, 'all'>; label: string } => cat.id !== 'all'
  );

  return (
    <div>
      {/* Hero Campaign Frame */}
      <section className="relative -mt-16 flex min-h-[620px] h-[86vh] max-h-[880px] w-full items-end overflow-hidden bg-[#09090B] pb-16 pt-28 md:-mt-[74px] md:items-center md:pb-12 md:pt-[74px]">
        <img
          src={HERO_IMAGE}
          alt="Кампания NOIRÉ FW25 — модель в чёрной технологичной парке и панаме"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[76%_12%] lg:object-[70%_12%]"
        />
        <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="hero-smoke-veil pointer-events-none absolute inset-0" />

        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="max-w-xl">
            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="h-px w-9 bg-white/75" />
              <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#E4E4E7]">
                Коллекция FW25
              </span>
            </div>

            <h1 className="headline-hero mt-5 font-display font-bold uppercase text-white">
              <span className="block">Владей</span>
              <span className="block">тьмой</span>
            </h1>

            <p className="mt-5 text-[12px] font-normal uppercase leading-[1.9] tracking-[0.28em] text-[#D8D8DF] sm:text-[13px]">
              <span className="block">Премиальный стритвир</span>
              <span className="block">для бесстрашных</span>
            </p>

            <div className="mt-8">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center gap-4 border border-white/80 bg-transparent px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
              >
                <span>В каталог</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Service Trust Strip */}
      <section aria-label="Преимущества магазина" className="border-y border-[#222227] bg-[#0A0A0C]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 divide-y divide-[#222227] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {TRUST_ITEMS.map(({ icon: Icon, title, subtitle }) => (
              <div
                key={title}
                className="flex items-center gap-4 py-6 sm:px-4 lg:justify-center lg:px-6 lg:py-7"
              >
                <Icon className="h-6 w-6 shrink-0 text-white/90" strokeWidth={1.25} aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                    {title}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[#9A9AA3]">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Collection Grid (8 core pieces across 2 clean rows) */}
      <section aria-labelledby="featured-heading" className="bg-[#0A0A0C]">
        <div className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
          <div className="flex items-end justify-between gap-4">
            <h2
              id="featured-heading"
              className="font-display text-2xl font-medium uppercase tracking-[0.06em] text-white sm:text-[28px]"
            >
              Избранная коллекция
            </h2>
            <button
              type="button"
              onClick={onShopNow}
              className="inline-flex items-center gap-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[#D8D8DF] whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer"
            >
              <span className="tabular-nums">Все модели ({PRODUCTS.length})</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onSelect={onSelectProduct}
                onQuickAdd={onQuickAdd}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={onShopNow}
              className="inline-flex items-center gap-4 border border-white/75 px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white whitespace-nowrap transition-colors duration-200 hover:bg-white hover:text-[#0A0A0C] tabular-nums cursor-pointer"
            >
              <span>Смотреть весь каталог ({PRODUCTS.length})</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </section>

      {/* Direct Category Index */}
      <section aria-label="Разделы каталога" className="border-t border-[#222227] bg-[#0C0C0F]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 divide-x divide-y divide-[#1F1F25] sm:grid-cols-4 lg:grid-cols-7 lg:divide-y-0">
            {categories.map((cat) => {
              const count = PRODUCTS.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="group flex flex-col items-start justify-between gap-2 px-4 py-5 text-left transition-colors hover:bg-[#141419] cursor-pointer"
                >
                  <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#E4E4E8] group-hover:text-white">
                    {cat.label}
                  </span>
                  <span className="text-[11px] text-[#8A8A94] tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Inner Circle Newsletter Strip */}
      <NewsletterBar
        subscribedEmail={subscribedEmail}
        onSubscribe={onSubscribe}
        onCopyPromo={onCopyPromo}
      />
    </div>
  );
}
