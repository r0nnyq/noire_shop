import { useEffect, useState, type FormEvent } from 'react';
import { Check, Heart, Package, Trash2, X } from 'lucide-react';
import { formatPrice, PRODUCTS } from '../data/products';
import type { CustomerProfile, OrderRecord, Product } from '../types/store';
import { ProductImage } from './ProductImage';

export type AccountTab = 'wishlist' | 'orders' | 'profile';

interface AccountDrawerProps {
  open: boolean;
  initialTab: AccountTab;
  wishlistIds: string[];
  orders: OrderRecord[];
  profile: CustomerProfile;
  onClose: () => void;
  onSelectProduct: (product: Product, colorId: string) => void;
  onToggleWishlist: (productId: string) => void;
  onSaveProfile: (profile: CustomerProfile) => void;
}

export function AccountDrawer({
  open,
  initialTab,
  wishlistIds,
  orders,
  profile,
  onClose,
  onSelectProduct,
  onToggleWishlist,
  onSaveProfile,
}: AccountDrawerProps) {
  const [tab, setTab] = useState<AccountTab>(initialTab);
  const [draft, setDraft] = useState<CustomerProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setDraft(profile);
    setSavedNotice(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, initialTab, profile, onClose]);

  if (!open) return null;

  const wishlistedProducts = PRODUCTS.filter((product) => wishlistIds.includes(product.id));

  const handleSubmitProfile = (event: FormEvent) => {
    event.preventDefault();
    onSaveProfile({
      fullName: draft.fullName.trim(),
      phone: draft.phone.trim(),
      email: draft.email.trim(),
      city: draft.city.trim(),
      address: draft.address.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Личный кабинет NOIRÉ"
    >
      <button
        type="button"
        aria-label="Закрыть кабинет"
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-xs"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#26262C] bg-[#0B0B0D]">
        <div className="flex h-[70px] items-center justify-between border-b border-[#222227] px-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">
            Кабинет
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex h-10 w-10 -mr-2 items-center justify-center text-white/80 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Разделы кабинета"
          className="grid grid-cols-3 border-b border-[#222227] text-center"
        >
          {[
            { id: 'wishlist' as const, label: `Избранное (${wishlistedProducts.length})` },
            { id: 'orders' as const, label: `Заказы (${orders.length})` },
            { id: 'profile' as const, label: 'Данные' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative py-3.5 text-[10px] font-medium uppercase tracking-[0.14em] whitespace-nowrap transition-colors tabular-nums cursor-pointer ${
                  active ? 'text-white' : 'text-[#909099] hover:text-white'
                }`}
              >
                {item.label}
                {active && <span className="absolute inset-x-0 bottom-0 h-px bg-white" />}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {tab === 'wishlist' && (
            <>
              {wishlistedProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Heart className="h-8 w-8 text-[#52525B]" strokeWidth={1.25} />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                    Список избранного пуст
                  </p>
                  <p className="mt-2 text-[13px] text-[#96969F]">
                    Сохраняйте понравившиеся модели, чтобы быстро вернуться к выбору размера.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#202026]">
                  {wishlistedProducts.map((product) => (
                    <div key={product.id} className="flex gap-4 py-4 first:pt-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product, product.colors[0].id);
                        }}
                        className="h-24 w-[72px] shrink-0 border border-[#24242B] cursor-pointer"
                      >
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          toneClass={product.colors[0].toneClass}
                          className={product.cardImageClass}
                        />
                      </button>
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-semibold uppercase tracking-[0.08em] text-white">
                              {product.name}
                            </p>
                            <p className="mt-0.5 text-[13px] text-[#B4B4BC] tabular-nums">
                              {formatPrice(product.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(product.id)}
                            aria-label={`Убрать ${product.name} из избранного`}
                            className="flex h-8 w-8 -mr-1 items-center justify-center text-[#7E7E87] hover:text-white cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product, product.colors[0].id);
                          }}
                          className="mt-2 self-start border border-[#34343D] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.15em] text-white transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
                        >
                          Выбрать размер
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'orders' && (
            <>
              {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <Package className="h-8 w-8 text-[#52525B]" strokeWidth={1.25} />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                    Заказов пока нет
                  </p>
                  <p className="mt-2 text-[13px] text-[#96969F]">
                    Оформленные заказы и их статусы будут храниться здесь.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <article
                      key={order.id}
                      className="border border-[#24242A] bg-[#0E0E12] p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-[#1E1E24] pb-3">
                        <div>
                          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white tabular-nums">
                            Заказ #{order.id}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#96969F]">{order.createdAt}</p>
                        </div>
                        <span className="text-[13px] font-semibold text-white tabular-nums">
                          {formatPrice(order.total)}
                        </span>
                      </div>

                      <p className="text-[12px] text-[#D2D2DA]">{order.status}</p>

                      <div className="space-y-1.5 text-[12px] text-[#A2A2AB]">
                        {order.items.map((line) => (
                          <p
                            key={`${order.id}-${line.productId}-${line.size}-${line.colorName}`}
                            className="truncate tabular-nums"
                          >
                            {line.name} · {line.colorName} · {line.size} × {line.quantity}
                          </p>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSubmitProfile} className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[#9A9AA3]">
                Сохраните контактные данные в браузере, чтобы автоматически заполнять форму при
                оформлении заказа.
              </p>

              {[
                { id: 'pr-name', key: 'fullName' as const, label: 'Имя и фамилия', type: 'text', placeholder: 'Алексей Соколов' },
                { id: 'pr-phone', key: 'phone' as const, label: 'Телефон', type: 'tel', placeholder: '+7 (999) 123-45-67' },
                { id: 'pr-email', key: 'email' as const, label: 'Email', type: 'email', placeholder: 'name@example.com' },
                { id: 'pr-city', key: 'city' as const, label: 'Город', type: 'text', placeholder: 'Москва' },
                { id: 'pr-address', key: 'address' as const, label: 'Адрес доставки', type: 'text', placeholder: 'Улица, дом, квартира' },
              ].map((field) => (
                <div key={field.id}>
                  <label
                    htmlFor={field.id}
                    className="block text-[11px] font-medium uppercase tracking-[0.15em] text-[#A2A2AB]"
                  >
                    {field.label}
                  </label>
                  <input
                    id={field.id}
                    type={field.type}
                    value={draft[field.key]}
                    onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="mt-1.5 h-11 w-full border border-[#2E2E36] bg-[#0E0E12] px-3.5 text-[13px] text-white placeholder:text-[#666670]"
                  />
                </div>
              ))}

              <button
                type="submit"
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 bg-white text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A0A0C] transition-colors hover:bg-[#E4E4E7] cursor-pointer"
              >
                {savedNotice ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2} />
                    <span>Сохранено</span>
                  </>
                ) : (
                  <span>Сохранить данные</span>
                )}
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
