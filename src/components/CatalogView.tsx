import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  APPAREL_SIZES,
  CATEGORY_OPTIONS,
  COLOR_FILTER_OPTIONS,
  PRODUCTS,
  SHOE_SIZES,
} from '../data/products';
import type { CollectionId, Product, ProductCategory, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogViewProps {
  activeCategory: ProductCategory;
  onCategoryChange: (category: ProductCategory) => void;
  initialCollection: CollectionId;
  onCollectionChange: (collection: CollectionId) => void;
  wishlistIds: string[];
  onSelectProduct: (product: Product, colorId: string) => void;
  onQuickAdd: (product: Product, colorId: string, size: string) => void;
  onToggleWishlist: (productId: string) => void;
}

const COLLECTION_FILTERS: { id: CollectionId; label: string }[] = [
  { id: 'all', label: 'Все дропы' },
  { id: 'fw25', label: 'FW25 Monolith' },
  { id: 'utility', label: 'Night Division' },
  { id: 'core', label: 'Core Archive' },
];

function pluralizeModels(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} модель`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} модели`;
  return `${count} моделей`;
}

export function CatalogView({
  activeCategory,
  onCategoryChange,
  initialCollection,
  onCollectionChange,
  wishlistIds,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
}: CatalogViewProps) {
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [colorFilter, setColorFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const visibleSizes = activeCategory === 'shoes' ? SHOE_SIZES : APPAREL_SIZES;

  const handleSelectCategory = (next: ProductCategory) => {
    onCategoryChange(next);
    setSizeFilter('all');
  };

  const filteredProducts = useMemo(() => {
    const items = PRODUCTS.filter((product) => {
      if (activeCategory !== 'all' && product.category !== activeCategory) return false;
      if (initialCollection !== 'all' && product.collection !== initialCollection) return false;
      if (colorFilter !== 'all') {
        const hasColor = product.colors.some((c) => c.id === colorFilter);
        if (!hasColor) return false;
      }
      if (sizeFilter !== 'all') {
        const hasSize = product.sizes.some((s) => s.label === sizeFilter && s.inStock);
        if (!hasSize) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...items].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...items].sort((a, b) => b.price - a.price);
      case 'newest':
        return [...items].sort((a, b) => Number(b.isNew) - Number(a.isNew));
      default:
        return items;
    }
  }, [activeCategory, initialCollection, colorFilter, sizeFilter, sortBy]);

  const hasActiveFilters =
    activeCategory !== 'all' ||
    initialCollection !== 'all' ||
    colorFilter !== 'all' ||
    sizeFilter !== 'all';

  const resetFilters = () => {
    onCategoryChange('all');
    onCollectionChange('all');
    setColorFilter('all');
    setSizeFilter('all');
    setSortBy('featured');
  };

  return (
    <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-col justify-between gap-5 border-b border-[#222227] pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A9AA3] tabular-nums">
            Магазин · {pluralizeModels(filteredProducts.length)}
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold uppercase tracking-[0.04em] text-white sm:text-5xl">
            Каталог NOIRÉ
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {COLLECTION_FILTERS.map((col) => {
            const active = initialCollection === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => onCollectionChange(col.id)}
                className={`border px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'border-white bg-white text-[#0A0A0C]'
                    : 'border-[#2B2B32] text-[#B4B4BC] hover:border-white/60 hover:text-white'
                }`}
              >
                {col.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category tabs with quiet counts */}
      <div
        className="flex items-center gap-x-6 gap-y-2 overflow-x-auto border-b border-[#222227] py-4"
        role="tablist"
        aria-label="Категории одежды"
      >
        {CATEGORY_OPTIONS.map((option) => {
          const active = activeCategory === option.id;
          const count =
            option.id === 'all'
              ? PRODUCTS.filter(
                  (p) => initialCollection === 'all' || p.collection === initialCollection
                ).length
              : PRODUCTS.filter(
                  (p) =>
                    p.category === option.id &&
                    (initialCollection === 'all' || p.collection === initialCollection)
                ).length;

          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCategory(option.id)}
              className={`relative py-2 text-[11px] font-medium uppercase tracking-[0.15em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-[#95959E] hover:text-white'
              }`}
            >
              <span>{option.label}</span>
              <span className="ml-1.5 text-[10px] text-[#787882] tabular-nums">{count}</span>
              {active && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-white" />
              )}
            </button>
          );
        })}
      </div>

      {/* Secondary filter toolbar: sizes, color swatches, sort */}
      <div className="flex flex-col gap-4 border-b border-[#1D1D22] py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-4">
          {/* Size buttons */}
          <div className="flex flex-wrap items-center gap-1" aria-label="Фильтр по размеру">
            <button
              type="button"
              onClick={() => setSizeFilter('all')}
              className={`h-9 border px-2.5 text-[10px] font-medium uppercase tracking-[0.12em] whitespace-nowrap transition-colors cursor-pointer ${
                sizeFilter === 'all'
                  ? 'border-white text-white'
                  : 'border-[#28282F] text-[#95959E] hover:border-white/50 hover:text-white'
              }`}
            >
              Все размеры
            </button>
            {visibleSizes.map((size) => {
              const active = sizeFilter === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSizeFilter(active ? 'all' : size)}
                  className={`h-9 min-w-9 border px-2.5 text-[10px] font-medium uppercase tracking-[0.1em] whitespace-nowrap tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'border-white bg-white text-[#0A0A0C]'
                      : 'border-[#28282F] text-[#95959E] hover:border-white/50 hover:text-white'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <span aria-hidden="true" className="hidden h-5 w-px bg-[#26262D] sm:inline-block" />

          {/* Color swatch filter */}
          <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Фильтр по цвету">
            {COLOR_FILTER_OPTIONS.map((option) => {
              const active = colorFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={option.name}
                  title={option.name}
                  onClick={() => setColorFilter(active && option.id !== 'all' ? 'all' : option.id)}
                  className={`h-4.5 w-4.5 rounded-full border transition-transform cursor-pointer ${
                    option.swatchClass
                  } ${
                    active
                      ? 'border-white ring-1 ring-white ring-offset-2 ring-offset-[#0A0A0C]'
                      : 'border-[#4D4D56] hover:scale-110 hover:border-white/80'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start lg:self-auto">
          <label htmlFor="catalog-sort" className="sr-only">
            Сортировка
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            className="h-9 border border-[#2C2C34] bg-[#0E0E11] px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-white cursor-pointer"
          >
            <option value="featured">По умолчанию</option>
            <option value="newest">Сначала новинки</option>
            <option value="price-asc">Сначала дешевле</option>
            <option value="price-desc">Сначала дороже</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-9 items-center gap-1.5 border border-[#2C2C34] px-3 text-[11px] uppercase tracking-[0.14em] text-[#B8B8C0] whitespace-nowrap transition-colors hover:border-white hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Сбросить</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center border border-[#242429] bg-[#0D0D10] px-6 py-20 text-center">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-white">
            Нет моделей по выбранным фильтрам
          </p>
          <p className="mt-2 text-[13px] text-[#9A9AA3]">
            Попробуйте выбрать другой размер, оттенок или сбросьте ограничения.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 border border-white/80 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
          >
            Показать все модели ({PRODUCTS.length})
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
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
      )}
    </section>
  );
}
