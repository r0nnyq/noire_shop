import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatPrice, PRODUCTS } from '../data/products';
import type { Product } from '../types/store';
import { ProductImage } from './ProductImage';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product, colorId: string) => void;
}

const SUGGESTIONS = [
  'Пуховик',
  'Пальто',
  'Куртка',
  'Зип-худи',
  'Свитер',
  'Жилет',
  'Широкие брюки',
  'Джинсы',
  'Дерби',
  'Ботинки',
  'Сумка',
];

export function SearchOverlay({ open, onClose, onSelectProduct }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const cleaned = query.trim().toLowerCase();
    if (!cleaned) return PRODUCTS.slice(0, 8);
    return PRODUCTS.filter((product) => {
      const haystack = [
        product.name,
        product.subtitle,
        product.categoryLabel,
        product.collectionLabel,
        product.description,
        ...product.colors.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(cleaned);
    }).slice(0, 12);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Поиск по каталогу NOIRÉ"
    >
      <button
        type="button"
        aria-label="Закрыть поиск"
        onClick={onClose}
        className="absolute inset-0 bg-black/78 backdrop-blur-xs"
      />

      <div className="relative z-10 max-h-[88vh] w-full overflow-y-auto border-b border-[#2A2A32] bg-[#0B0B0D]">
        <div className="mx-auto max-w-[1320px] px-5 py-6 sm:px-8 lg:px-12 lg:py-8">
          <div className="flex items-center gap-3 border-b border-[#34343D] pb-3.5 focus-within:border-white">
            <Search className="h-5 w-5 shrink-0 text-[#9A9AA3]" strokeWidth={1.5} />
            <label htmlFor="store-search-input" className="sr-only">
              Поиск одежды
            </label>
            <input
              ref={inputRef}
              id="store-search-input"
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск по моделям, категориям, цветам..."
              className="flex-1 bg-transparent text-base text-white placeholder:text-[#74747D] focus:outline-none sm:text-lg"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-[11px] uppercase tracking-[0.14em] text-[#9A9AA3] hover:text-white cursor-pointer"
              >
                Очистить
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть поиск"
              className="flex h-10 w-10 -mr-2 items-center justify-center text-white/85 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#7F7F88]">
              Популярное:
            </span>
            {SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="text-[12px] text-[#B8B8C0] underline-offset-4 transition-colors hover:text-white hover:underline cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>

          <div className="mt-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E97]">
              {query.trim() ? `Результаты (${results.length})` : 'Рекомендуемые модели'}
            </p>

            {results.length === 0 ? (
              <p className="py-12 text-center text-[14px] text-[#9A9AA3]">
                По запросу «{query}» ничего не найдено.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                {results.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product, product.colors[0].id);
                    }}
                    className="group border border-[#24242A] bg-[#0D0D10] text-left transition-colors hover:border-[#4A4A53] cursor-pointer"
                  >
                    <div className="aspect-[3/4] w-full overflow-hidden">
                      <ProductImage
                        src={product.image}
                        alt={product.imageAlt}
                        label={product.name}
                        toneClass={product.colors[0].toneClass}
                        className={`${product.cardImageClass} group-hover:brightness-105`}
                      />
                    </div>
                    <div className="border-t border-[#1D1D22] p-3">
                      <p className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-white">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#A2A2AB] tabular-nums">
                        {formatPrice(product.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
