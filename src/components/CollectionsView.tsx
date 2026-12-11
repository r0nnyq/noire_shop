import { ArrowRight } from 'lucide-react';
import { COLLECTIONS, PRODUCTS } from '../data/products';
import type { CollectionId } from '../types/store';
import { ProductImage } from './ProductImage';

interface CollectionsViewProps {
  onOpenCollection: (collectionId: Exclude<CollectionId, 'all'>) => void;
}

export function CollectionsView({ onOpenCollection }: CollectionsViewProps) {
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="border-b border-[#222227] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A9AA3] tabular-nums">
          Архив сезонов · {COLLECTIONS.length} капсулы
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold uppercase tracking-[0.04em] text-white sm:text-5xl">
          Коллекции
        </h1>
      </div>

      <div className="mt-10 flex flex-col gap-12 lg:gap-16">
        {COLLECTIONS.map((collection, idx) => {
          const count = PRODUCTS.filter((p) => p.collection === collection.id).length;
          const reversed = idx % 2 === 1;

          return (
            <article
              key={collection.id}
              className="grid grid-cols-1 items-stretch border border-[#242429] bg-[#0D0D10] lg:grid-cols-2"
            >
              <div
                className={`relative min-h-[380px] lg:min-h-[520px] ${
                  reversed ? 'lg:order-2' : 'lg:order-1'
                }`}
              >
                <ProductImage
                  src={collection.image}
                  alt={collection.imageAlt}
                  label={`${collection.code} ${collection.title}`}
                  className={`${collection.imageClass} lg:h-full`}
                  backdropClassName="bg-[#111114]"
                />
              </div>

              <div
                className={`flex flex-col justify-between p-8 sm:p-10 lg:p-14 ${
                  reversed
                    ? 'lg:order-1 lg:border-r lg:border-[#242429]'
                    : 'lg:order-2 lg:border-l lg:border-[#242429]'
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A9AA3]">
                    <span>{collection.index}</span>
                    <span>{collection.season}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{count} позиций</span>
                  </div>

                  <h2 className="mt-5 font-display text-4xl font-semibold uppercase tracking-[0.04em] text-white sm:text-5xl">
                    {collection.code} — {collection.title}
                  </h2>

                  <p className="mt-5 max-w-lg text-[15px] leading-[1.7] text-[#C2C2CA]">
                    {collection.description}
                  </p>
                </div>

                <div className="mt-10 border-t border-[#222227] pt-6">
                  <p className="text-[12px] tracking-[0.06em] text-[#9898A1]">
                    {collection.materialNote}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenCollection(collection.id)}
                    className="mt-6 inline-flex items-center gap-4 border border-white/80 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white whitespace-nowrap transition-colors duration-200 hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
                  >
                    <span>Смотреть капсулу</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
