import { useEffect, useState } from 'react';
import { Check, ChevronDown, Heart, Ruler, X } from 'lucide-react';
import { formatPrice, FREE_SHIPPING_THRESHOLD, SIZE_GUIDES } from '../data/products';
import type { Product } from '../types/store';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  initialColorId: string;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, colorId: string, size: string) => void;
  onToggleWishlist: (productId: string) => void;
}

type GalleryAngle = 'card' | 'full' | 'detail';
type AccordionKey = 'description' | 'materials' | 'shipping';

const ANGLES: { id: GalleryAngle; label: string }[] = [
  { id: 'card', label: 'Основной' },
  { id: 'full', label: 'Силуэт' },
  { id: 'detail', label: 'Детали' },
];

export function ProductDetailModal({
  product,
  initialColorId,
  isWishlisted,
  onClose,
  onAddToCart,
  onToggleWishlist,
}: ProductDetailModalProps) {
  const [selectedColorId, setSelectedColorId] = useState(initialColorId);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [angle, setAngle] = useState<GalleryAngle>('card');
  const [sizeError, setSizeError] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<AccordionKey | null>('description');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedColorId(
      product.colors.some((c) => c.id === initialColorId) ? initialColorId : product.colors[0].id
    );
    const defaultSize = product.sizes.length === 1 ? product.sizes[0].label : '';
    setSelectedSize(defaultSize);
    setAngle('card');
    setSizeError(false);
    setShowSizeGuide(false);
    setOpenAccordion('description');
    setJustAdded(false);
  }, [product, initialColorId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeColor =
    product.colors.find((c) => c.id === selectedColorId) ?? product.colors[0];

  const getAngleClass = (target: GalleryAngle) => {
    if (target === 'full') return product.fullImageClass;
    if (target === 'detail') return product.detailImageClass;
    return product.cardImageClass;
  };

  const sizeGuide = SIZE_GUIDES[product.sizeGuideType];

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);
    onAddToCart(product, activeColor.id, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const toggleAccordion = (key: AccordionKey) => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6 lg:p-10"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <button
        type="button"
        aria-label="Закрыть карточку товара"
        onClick={onClose}
        className="absolute inset-0 bg-black/82 backdrop-blur-xs"
      />

      <div className="relative z-10 flex h-full max-h-[92vh] w-full max-w-[1100px] flex-col overflow-hidden border border-[#2C2C34] bg-[#0B0B0E] md:h-auto md:grid md:grid-cols-[1.05fr_0.95fr]">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center border border-[#2C2C34] bg-[#0B0B0E]/90 text-white/85 transition-colors hover:border-white hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        {/* Scrollable body wrapper on mobile, split columns on desktop */}
        <div className="flex flex-1 flex-col overflow-y-auto md:contents">
          {/* Left gallery column */}
          <div className="flex flex-col border-b border-[#222227] bg-[#101014] md:border-b-0 md:border-r">
            <div className="relative aspect-[3/4] w-full md:flex-1 md:aspect-auto md:min-h-[540px]">
              <ProductImage
                src={product.image}
                alt={`${product.imageAlt} — цвет ${activeColor.name}`}
                label={product.name}
                toneClass={activeColor.toneClass}
                className={getAngleClass(angle)}
              />
              {product.isNew && (
                <span className="pointer-events-none absolute left-4 top-4 bg-[#1E1E24]/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white">
                  NEW
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 border-t border-[#222227] divide-x divide-[#222227] bg-[#0B0B0E]">
              {ANGLES.map((item) => {
                const active = angle === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAngle(item.id)}
                    className={`flex items-center justify-center gap-2.5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#17171C] text-white'
                        : 'text-[#8E8E97] hover:bg-[#121216] hover:text-white'
                    }`}
                  >
                    <span className="h-7 w-5 overflow-hidden border border-[#2E2E36] shrink-0">
                      <ProductImage
                        src={product.image}
                        alt=""
                        toneClass={activeColor.toneClass}
                        className={getAngleClass(item.id)}
                      />
                    </span>
                    <span className="whitespace-nowrap">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right contiguous purchase column */}
          <div className="flex flex-col overflow-y-auto p-6 pb-24 sm:p-8 md:max-h-[90vh] md:pb-8 lg:p-10">
            <div className="flex items-center gap-2 pr-10 text-[11px] uppercase tracking-[0.16em] text-[#96969F]">
              <span>{product.categoryLabel}</span>
              <span aria-hidden="true">/</span>
              <span>{product.collectionLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{product.sku}</span>
            </div>

            <h2
              id="pdp-title"
              className="mt-3 font-display text-3xl font-semibold uppercase tracking-[0.04em] text-white sm:text-[34px]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-[14px] text-[#A2A2AB]">{product.subtitle}</p>

            <div className="mt-5 flex items-baseline justify-between border-y border-[#222227] py-4">
              <span className="text-xl font-semibold tracking-[0.02em] text-white tabular-nums">
                {formatPrice(product.price)}
              </span>
              <span className="text-[12px] text-[#B4B4BC]">В наличии · отправка за 24 ч</span>
            </div>

            {/* Color selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                <span className="text-[#96969F]">Цвет</span>
                <span className="font-medium text-white">{activeColor.name}</span>
              </div>
              <div className="mt-3 flex items-center gap-3" role="radiogroup" aria-label="Выбор цвета">
                {product.colors.map((variant) => {
                  const selected = variant.id === activeColor.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={variant.name}
                      onClick={() => setSelectedColorId(variant.id)}
                      className={`h-7 w-7 rounded-full border transition-transform cursor-pointer ${
                        variant.swatchClass
                      } ${
                        selected
                          ? 'border-white ring-1 ring-white ring-offset-2 ring-offset-[#0B0B0E]'
                          : 'border-[#4D4D56] hover:scale-105 hover:border-white'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#96969F]">
                  Размер
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[#B8B8C0] underline underline-offset-4 transition-colors hover:text-white cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Таблица размеров</span>
                </button>
              </div>

              <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                {product.sizes.map((size) => {
                  const selected = selectedSize === size.label;
                  const wide = product.sizes.length === 1;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      disabled={!size.inStock}
                      onClick={() => {
                        setSelectedSize(size.label);
                        setSizeError(false);
                      }}
                      className={`h-11 border text-[11px] font-medium uppercase tracking-[0.12em] whitespace-nowrap tabular-nums transition-colors ${
                        wide ? 'col-span-4 sm:col-span-5' : ''
                      } ${
                        !size.inStock
                          ? 'border-[#1E1E24] bg-[#0D0D10] text-[#4E4E57] line-through cursor-not-allowed'
                          : selected
                            ? 'border-white bg-white text-[#0A0A0C] cursor-pointer'
                            : 'border-[#2E2E36] bg-transparent text-white hover:border-white cursor-pointer'
                      }`}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>

              {sizeError && (
                <p role="alert" className="mt-2 text-xs text-[#E5A0A0]">
                  Пожалуйста, выберите размер перед добавлением в корзину.
                </p>
              )}

              {showSizeGuide && (
                <div className="mt-4 overflow-x-auto border border-[#26262D] bg-[#0E0E12]">
                  <table className="w-full text-left text-[12px] tabular-nums">
                    <thead>
                      <tr className="border-b border-[#222228] text-[10px] uppercase tracking-[0.14em] text-[#9898A1]">
                        {sizeGuide.headers.map((header) => (
                          <th key={header} className="px-3 py-2.5 font-medium whitespace-nowrap">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1D1D23] text-[#E4E4E8]">
                      {sizeGuide.rows.map((row) => (
                        <tr key={row[0]}>
                          {row.map((cell, index) => (
                            <td
                              key={`${row[0]}-${index}`}
                              className={`px-3 py-2 whitespace-nowrap ${
                                index === 0 ? 'font-semibold text-white' : 'text-[#B8B8C0]'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Desktop primary purchase controls */}
            <div className="mt-7 hidden gap-2.5 md:flex">
              <button
                type="button"
                onClick={handleAdd}
                className="flex h-12 flex-1 items-center justify-center gap-2 border border-white bg-white px-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A0A0C] transition-colors hover:bg-[#E4E4E7] whitespace-nowrap cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2} />
                    <span>Добавлено в корзину</span>
                  </>
                ) : (
                  <span>Добавить в корзину</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'Убрать из избранного' : 'Добавить в избранное'}
                aria-pressed={isWishlisted}
                className={`flex h-12 w-12 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                  isWishlisted
                    ? 'border-white bg-[#1A1A20] text-white'
                    : 'border-[#33333C] text-white/85 hover:border-white hover:text-white'
                }`}
              >
                <Heart
                  className="h-4 w-4"
                  strokeWidth={1.6}
                  fill={isWishlisted ? 'currentColor' : 'none'}
                />
              </button>
            </div>

            {/* Details accordion */}
            <div className="mt-8 border-t border-[#222227] divide-y divide-[#222227]">
              {[
                {
                  key: 'description' as const,
                  title: 'Описание и посадка',
                  content: `${product.description} ${product.fit}`,
                },
                {
                  key: 'materials' as const,
                  title: 'Состав и уход',
                  content: `${product.composition} ${product.care}`,
                },
                {
                  key: 'shipping' as const,
                  title: 'Доставка и возврат',
                  content: `Отправляем заказы в течение 24 часов. Бесплатная курьерская доставка при заказе от ${formatPrice(FREE_SHIPPING_THRESHOLD)}. Обмен или возврат в течение 14 дней с момента получения.`,
                },
              ].map((section) => {
                const isOpen = openAccordion === section.key;
                return (
                  <div key={section.key}>
                    <button
                      type="button"
                      onClick={() => toggleAccordion(section.key)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between py-4 text-left text-[11px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:text-[#D4D4DA] cursor-pointer"
                    >
                      <span>{section.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#9A9AA3] transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-white' : ''
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-[13px] leading-[1.7] text-[#ACADB5]">
                        {section.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Mobile sticky purchase bar */}
        <div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-[#26262D] bg-[#0B0B0E]/96 p-3.5 backdrop-blur-md md:hidden">
          <button
            type="button"
            onClick={handleAdd}
            className="flex h-12 flex-1 items-center justify-center gap-2 bg-white px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0A0A0C] cursor-pointer"
          >
            {justAdded ? 'Добавлено' : `В корзину · ${formatPrice(product.price)}`}
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Убрать из избранного' : 'В избранное'}
            className="flex h-12 w-12 items-center justify-center border border-[#34343D] text-white cursor-pointer"
          >
            <Heart
              className="h-4 w-4"
              strokeWidth={1.6}
              fill={isWishlisted ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
