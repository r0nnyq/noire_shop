import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  ACTIVE_PROMO_CODE,
  ACTIVE_PROMO_RATE,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
  getProductById,
  STANDARD_SHIPPING_COST,
} from '../data/products';
import type { CartItem, CustomerProfile, OrderRecord, PaymentMethod } from '../types/store';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  savedProfile: CustomerProfile;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onGoToShop: () => void;
  onPlaceOrder: (order: OrderRecord, saveCustomer: CustomerProfile) => void;
  onViewOrders: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

export function CartDrawer({
  open,
  items,
  savedProfile,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onGoToShop,
  onPlaceOrder,
  onViewOrders,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');
  const [form, setForm] = useState<CustomerProfile>(savedProfile);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const handleClose = () => {
    onClose();
    if (step === 'confirmed') {
      window.setTimeout(() => {
        setStep('cart');
        setConfirmedOrder(null);
      }, 150);
    }
  };

  useEffect(() => {
    if (!open) return;
    setForm(savedProfile);
  }, [open, savedProfile]);

  useEffect(() => {
    if (items.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [items.length, step]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        if (step === 'confirmed') {
          window.setTimeout(() => {
            setStep('cart');
            setConfirmedOrder(null);
          }, 150);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, step, onClose]);

  if (!open) return null;

  const resolvedItems = items
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return null;
      const color = product.colors.find((c) => c.id === item.colorId) ?? product.colors[0];
      return { item, product, color };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolvedItems.reduce(
    (sum, entry) => sum + entry.product.price * entry.item.quantity,
    0
  );
  const discount = appliedPromo ? Math.round(subtotal * ACTIVE_PROMO_RATE) : 0;
  const afterDiscount = subtotal - discount;
  const shipping =
    resolvedItems.length === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_COST;
  const total = afterDiscount + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);

  const handleApplyPromo = (event: FormEvent) => {
    event.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (code === ACTIVE_PROMO_CODE) {
      setAppliedPromo(ACTIVE_PROMO_CODE);
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError(`Промокод «${code}» не найден. Попробуйте ${ACTIVE_PROMO_CODE}.`);
    }
  };

  const handleCheckoutSubmit = (event: FormEvent) => {
    event.preventDefault();
    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const city = form.city.trim();
    const address = form.address.trim();

    if (!fullName || !phone || !city || !address) {
      setFormError('Заполните имя, телефон, город и адрес доставки.');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Проверьте корректность электронной почты.');
      return;
    }

    const orderNumber = `NR-${Math.floor(1000 + Math.random() * 9000)}`;
    const customerData: CustomerProfile = { fullName, phone, email, city, address };
    const newOrder: OrderRecord = {
      id: orderNumber,
      createdAt: new Date().toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
      status: 'Подтверждён — готовим к отправке',
      items: resolvedItems.map(({ item, product, color }) => ({
        productId: product.id,
        name: product.name,
        colorName: color.name,
        size: item.size,
        unitPrice: product.price,
        quantity: item.quantity,
        image: product.image,
      })),
      subtotal,
      discount,
      promoCode: appliedPromo,
      shipping,
      total,
      paymentMethod,
      customer: customerData,
    };

    setFormError('');
    setConfirmedOrder(newOrder);
    setAppliedPromo(null);
    onPlaceOrder(newOrder, customerData);
    setStep('confirmed');
  };

  const title =
    step === 'cart'
      ? `Корзина (${resolvedItems.reduce((sum, e) => sum + e.item.quantity, 0)})`
      : step === 'checkout'
        ? 'Оформление заказа'
        : 'Заказ оформлен';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <button
        type="button"
        aria-label="Закрыть корзину"
        onClick={handleClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-xs"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#26262C] bg-[#0B0B0D]">
        {/* Header */}
        <div className="flex h-[70px] items-center justify-between border-b border-[#222227] px-6">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Назад в корзину"
                className="flex h-9 w-9 -ml-2 items-center justify-center text-white/80 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              </button>
            )}
            <h2
              id="cart-drawer-title"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-white tabular-nums"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрыть"
            className="flex h-10 w-10 -mr-2 items-center justify-center text-white/80 transition-colors hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Step 1: Cart Items */}
        {step === 'cart' && (
          <>
            {resolvedItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <ShoppingBag className="h-9 w-9 text-[#52525B]" strokeWidth={1.25} />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                  Корзина пуста
                </p>
                <p className="mt-2 text-[13px] leading-relaxed text-[#96969F]">
                  Выберите позиции из новой коллекции FW25 Monolith или базовой линии Core.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onGoToShop();
                  }}
                  className="mt-6 inline-flex items-center gap-3 border border-white/80 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
                >
                  <span>Перейти в каталог</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </button>
              </div>
            ) : (
              <>
                <div className="border-b border-[#202026] bg-[#0E0E12] px-6 py-3.5">
                  <p className="text-[12px] text-[#C8C8D0] tabular-nums">
                    {remainingForFreeShipping === 0
                      ? 'Бесплатная доставка активирована'
                      : `До бесплатной доставки осталось ${formatPrice(remainingForFreeShipping)}`}
                  </p>
                  <progress
                    value={Math.min(afterDiscount, FREE_SHIPPING_THRESHOLD)}
                    max={FREE_SHIPPING_THRESHOLD}
                    aria-label="Прогресс до бесплатной доставки"
                    className="mt-2 block h-0.5 w-full appearance-none bg-[#26262E] [&::-webkit-progress-bar]:bg-[#26262E] [&::-webkit-progress-value]:bg-white [&::-moz-progress-bar]:bg-white"
                  />
                </div>

                <div className="flex-1 overflow-y-auto px-6 divide-y divide-[#202026]">
                  {resolvedItems.map(({ item, product, color }) => (
                    <div key={item.key} className="flex gap-4 py-5">
                      <div className="h-28 w-[84px] shrink-0 border border-[#24242B]">
                        <ProductImage
                          src={product.image}
                          alt={product.name}
                          toneClass={color.toneClass}
                          className={product.cardImageClass}
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-semibold uppercase tracking-[0.08em] text-white">
                              {product.name}
                            </p>
                            <p className="mt-1 text-[12px] text-[#96969F]">
                              {color.name} · {item.size}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Удалить ${product.name}`}
                            className="flex h-8 w-8 -mr-1.5 -mt-1 items-center justify-center text-[#7E7E87] transition-colors hover:text-white cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center border border-[#2C2C34]">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label="Уменьшить количество"
                              className="flex h-9 w-9 items-center justify-center text-white/80 hover:bg-[#18181D] hover:text-white cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                            <span className="w-8 text-center text-[12px] font-medium text-white tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label="Увеличить количество"
                              className="flex h-9 w-9 items-center justify-center text-white/80 hover:bg-[#18181D] hover:text-white cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                            </button>
                          </div>

                          <span className="text-[13px] font-medium text-white tabular-nums">
                            {formatPrice(product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promo & totals */}
                <div className="border-t border-[#222227] bg-[#0D0D10] px-6 py-5">
                  {appliedPromo ? (
                    <div className="mb-4 flex items-center justify-between border border-[#303038] bg-[#131318] px-3.5 py-2.5 text-[12px]">
                      <span className="text-white">
                        Промокод <span className="font-semibold">{appliedPromo}</span> (−10%)
                      </span>
                      <button
                        type="button"
                        onClick={() => setAppliedPromo(null)}
                        className="text-[11px] uppercase tracking-[0.12em] text-[#9A9AA3] hover:text-white cursor-pointer"
                      >
                        Убрать
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyPromo} className="mb-4">
                      <div className="flex border border-[#2C2C34] bg-[#0A0A0C]">
                        <label htmlFor="promo-code-input" className="sr-only">
                          Промокод
                        </label>
                        <input
                          id="promo-code-input"
                          type="text"
                          value={promoInput}
                          onChange={(event) => {
                            setPromoInput(event.target.value);
                            if (promoError) setPromoError('');
                          }}
                          placeholder="Промокод (например, NOIRE10)"
                          className="h-10 flex-1 bg-transparent px-3 text-[12px] text-white placeholder:text-[#76767F] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="border-l border-[#2C2C34] px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
                        >
                          Применить
                        </button>
                      </div>
                      {promoError && (
                        <p className="mt-1.5 text-[11px] text-[#E5A0A0]">{promoError}</p>
                      )}
                    </form>
                  )}

                  <dl className="space-y-2 text-[13px] tabular-nums">
                    <div className="flex justify-between text-[#A2A2AB]">
                      <dt>Товары</dt>
                      <dd>{formatPrice(subtotal)}</dd>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#D8D8DF]">
                        <dt>Скидка {appliedPromo}</dt>
                        <dd>−{formatPrice(discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-[#A2A2AB]">
                      <dt>Доставка</dt>
                      <dd>{shipping === 0 ? 'Бесплатно' : formatPrice(shipping)}</dd>
                    </div>
                    <div className="flex justify-between border-t border-[#222227] pt-3 text-[15px] font-semibold text-white">
                      <dt>Итого</dt>
                      <dd>{formatPrice(total)}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="mt-5 flex h-12 w-full items-center justify-center gap-3 bg-white text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A0A0C] transition-colors hover:bg-[#E4E4E7] cursor-pointer"
                  >
                    <span>Оформить заказ</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-6">
              <div>
                <label
                  htmlFor="co-name"
                  className="block text-[11px] font-medium uppercase tracking-[0.15em] text-[#A2A2AB]"
                >
                  Имя и фамилия *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Алексей Соколов"
                  className="mt-1.5 h-11 w-full border border-[#2E2E36] bg-[#0E0E12] px-3.5 text-[13px] text-white placeholder:text-[#686872]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="co-phone"
                    className="block text-[11px] font-medium uppercase tracking-[0.15em] text-[#A2A2AB]"
                  >
                    Телефон *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+7 (999) 123-45-67"
                    className="mt-1.5 h-11 w-full border border-[#2E2E36] bg-[#0E0E12] px-3.5 text-[13px] text-white placeholder:text-[#686872]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="co-email"
                    className="block text-[11px] font-medium uppercase tracking-[0.15em] text-[#A2A2AB]"
                  >
                    Email
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="name@example.com"
                    className="mt-1.5 h-11 w-full border border-[#2E2E36] bg-[#0E0E12] px-3.5 text-[13px] text-white placeholder:text-[#686872]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="co-city"
                  className="block text-[11px] font-medium uppercase tracking-[0.15em] text-[#A2A2AB]"
                >
                  Город *
                </label>
                <input
                  id="co-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Москва"
                  className="mt-1.5 h-11 w-full border border-[#2E2E36] bg-[#0E0E12] px-3.5 text-[13px] text-white placeholder:text-[#686872]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="block text-[11px] font-medium uppercase tracking-[0.15em] text-[#A2A2AB]"
                >
                  Адрес доставки *
                </label>
                <input
                  id="co-address"
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Улица, дом, квартира"
                  className="mt-1.5 h-11 w-full border border-[#2E2E36] bg-[#0E0E12] px-3.5 text-[13px] text-white placeholder:text-[#686872]"
                />
              </div>

              <fieldset className="pt-2">
                <legend className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#A2A2AB]">
                  Способ оплаты
                </legend>
                <div className="mt-2.5 grid grid-cols-1 gap-2">
                  {[
                    {
                      id: 'card' as const,
                      title: 'Банковская карта при получении',
                      note: 'Терминал у курьера после осмотра заказа',
                    },
                    {
                      id: 'cod' as const,
                      title: 'Наличные при получении',
                      note: 'Без предоплаты и скрытых комиссий',
                    },
                  ].map((option) => {
                    const active = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentMethod(option.id)}
                        aria-pressed={active}
                        className={`border p-3.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-white bg-[#15151B]'
                            : 'border-[#2A2A32] bg-[#0D0D11] hover:border-[#4A4A55]'
                        }`}
                      >
                        <p className="text-[12px] font-medium text-white">{option.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#95959E]">{option.note}</p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {formError && (
                <p role="alert" className="border border-[#5A2E2E] bg-[#1F1212] px-3.5 py-2.5 text-xs text-[#F2B8B8]">
                  {formError}
                </p>
              )}
            </div>

            <div className="border-t border-[#222227] bg-[#0D0D10] px-6 py-5">
              <div className="flex items-center justify-between text-[14px] font-semibold text-white tabular-nums">
                <span>К оплате</span>
                <span>{formatPrice(total)}</span>
              </div>
              <p className="mt-1 text-[11px] text-[#8E8E97]">
                {shipping === 0
                  ? 'Бесплатная курьерская доставка включена.'
                  : `Включая доставку ${formatPrice(shipping)}.`}
              </p>
              <button
                type="submit"
                className="mt-4 flex h-12 w-full items-center justify-center bg-white text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0A0A0C] transition-colors hover:bg-[#E4E4E7] cursor-pointer"
              >
                Подтвердить заказ
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation Receipt */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-8">
            <div>
              <div className="flex h-11 w-11 items-center justify-center border border-white text-white">
                <Check className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A9AA3] tabular-nums">
                Заказ #{confirmedOrder.id} · {confirmedOrder.createdAt}
              </p>
              <h3 className="mt-2 font-display text-3xl font-semibold uppercase tracking-[0.04em] text-white">
                Готовим к отправке
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#ACADB5]">
                Мы сохранили квитанцию в разделе «Заказы». Менеджер свяжется по номеру{' '}
                <span className="text-white tabular-nums">{confirmedOrder.customer.phone}</span> для
                уточнения времени доставки.
              </p>

              <div className="mt-6 border-t border-[#222227] pt-5 space-y-3">
                {confirmedOrder.items.map((line) => (
                  <div
                    key={`${line.productId}-${line.colorName}-${line.size}`}
                    className="flex justify-between gap-4 text-[13px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">{line.name}</p>
                      <p className="text-[12px] text-[#95959E] tabular-nums">
                        {line.colorName} · {line.size} × {line.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-white tabular-nums">
                      {formatPrice(line.unitPrice * line.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-[#222227] pt-4 text-[13px] space-y-1.5 tabular-nums">
                <div className="flex justify-between text-[#9A9AA3]">
                  <span>Адрес</span>
                  <span className="text-right text-white">
                    {confirmedOrder.customer.city}, {confirmedOrder.customer.address}
                  </span>
                </div>
                <div className="flex justify-between text-[#9A9AA3]">
                  <span>Оплата</span>
                  <span className="text-white">
                    {confirmedOrder.paymentMethod === 'card'
                      ? 'Картой при получении'
                      : 'Наличными при получении'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#222227] pt-3 text-[15px] font-semibold text-white">
                  <span>Итого</span>
                  <span>{formatPrice(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onViewOrders();
                }}
                className="flex h-12 w-full items-center justify-center border border-white text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
              >
                Открыть историю заказов
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="flex h-11 w-full items-center justify-center text-[11px] uppercase tracking-[0.16em] text-[#A2A2AB] hover:text-white cursor-pointer"
              >
                Вернуться в магазин
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
