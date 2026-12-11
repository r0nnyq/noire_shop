import { useState } from 'react';
import { Heart } from 'lucide-react';
import { formatPrice } from '../data/products';
import type { Product } from '../types/store';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelect: (product: Product, colorId: string) => void;
  onQuickAdd: (product: Product, colorId: string, size: string) => void;
  onToggleWishlist: (productId: string) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelect,
  onQuickAdd,
  onToggleWishlist,
}: ProductCardProps) {
  const [selectedColorId, setSelectedColorId] = useState(product.colors[0].id);
  const activeColor =
    product.colors.find((variant) => variant.id === selectedColorId) ?? product.colors[0];

  return (
    <article className="group flex flex-col border border-[#26262B] bg-[#0D0D10] transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#4A4A53]">
      {/* Studio media slot */}
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(product, activeColor.id)}
          aria-label={`Открыть ${product.name}`}
          className="block h-full w-full text-left cursor-pointer"
        >
          <ProductImage
            src={product.image}
            alt={`${product.imageAlt} — цвет ${activeColor.name}`}
            label={product.name}
            toneClass={activeColor.toneClass}
            className={`${product.cardImageClass} group-hover:brightness-[1.05]`}
          />
        </button>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Убрать ${product.name} из избранного`
              : `Добавить ${product.name} в избранное`
          }
          aria-pressed={isWishlisted}
          className={`absolute left-2.5 top-2.5 flex h-9 w-9 items-center justify-center transition-opacity duration-150 cursor-pointer ${
            isWishlisted
              ? 'bg-[#141418]/90 text-white opacity-100'
              : 'bg-[#141418]/75 text-white/80 opacity-0 hover:text-white group-hover:opacity-100 focus-visible:opacity-100'
          }`}
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.6}
            fill={isWishlisted ? 'currentColor' : 'none'}
          />
        </button>

        {/* Single sharp NEW marker mirroring reference */}
        {product.isNew && (
          <span className="pointer-events-none absolute right-2.5 top-2.5 bg-[#26262B]/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
            NEW
          </span>
        )}

        {/* Quick-size hover overlay */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full border-t border-white/15 bg-[#0A0A0C]/92 px-3 py-2.5 opacity-0 backdrop-blur-xs transition-[transform,opacity] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
          <div className="mb-1.5 text-center text-[10px] font-medium uppercase tracking-[0.16em] text-[#B0B0B8]">
            Быстро в корзину
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1">
            {product.sizes.map((size) => (
              <button
                key={size.label}
                type="button"
                disabled={!size.inStock}
                onClick={() => onQuickAdd(product, activeColor.id, size.label)}
                className={`min-w-8 border px-2 py-1 text-[10px] font-medium uppercase tracking-[0.08em] whitespace-nowrap transition-colors duration-150 ${
                  size.inStock
                    ? 'border-[#33333A] text-white hover:border-white hover:bg-white hover:text-[#0A0A0C] cursor-pointer'
                    : 'border-[#202025] text-[#55555E] line-through cursor-not-allowed'
                }`}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Matte charcoal footer matching reference card anatomy */}
      <div className="flex flex-1 flex-col justify-between border-t border-[#1D1D22] bg-[#0C0C0E] p-4 sm:p-[18px]">
        <div>
          <button
            type="button"
            onClick={() => onSelect(product, activeColor.id)}
            className="block w-full truncate text-left text-[12px] font-semibold uppercase tracking-[0.09em] text-[#F4F4F5] transition-colors hover:text-white cursor-pointer"
          >
            {product.name}
          </button>
          <p className="mt-1 text-[13px] font-normal text-[#B8B8C0] tabular-nums">
            {formatPrice(product.price)}
          </p>
        </div>

        <div className="mt-3.5 flex items-center gap-2.5">
          <div className="flex items-center gap-2" role="radiogroup" aria-label={`Цвет ${product.name}`}>
            {product.colors.map((variant) => {
              const selected = variant.id === activeColor.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={variant.name}
                  title={variant.name}
                  onClick={() => setSelectedColorId(variant.id)}
                  className={`h-3.5 w-3.5 rounded-full border transition-transform duration-150 cursor-pointer ${
                    variant.swatchClass
                  } ${
                    selected
                      ? 'border-white ring-1 ring-white/75 ring-offset-2 ring-offset-[#0C0C0E]'
                      : 'border-[#55555E] hover:scale-110 hover:border-white/70'
                  }`}
                />
              );
            })}
          </div>
          <span className="ml-auto truncate text-[11px] text-[#8E8E97]">{activeColor.name}</span>
        </div>
      </div>
    </article>
  );
}
