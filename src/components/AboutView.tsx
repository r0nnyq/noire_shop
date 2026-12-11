import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/products';

interface AboutViewProps {
  onOpenShop: () => void;
}

const SPECS = [
  { value: '480 г/м²', label: 'Плотность гребенного футера' },
  { value: '15 000 мм', label: 'Водостойкость мембраны 3L' },
  { value: '14 дней', label: 'Свободный обмен и возврат' },
  { value: '2021', label: 'Год основания студии NOIRÉ' },
] as const;

const PRINCIPLES = [
  {
    index: '01.',
    title: 'Форма и пропорция',
    text: 'Каждый силуэт выстраивается от линии плеча и движения в городской среде. Мы убираем декоративный шум, оставляя чистую геометрию кроя и функциональные карманы.',
  },
  {
    index: '02.',
    title: 'Текстиль и стойкость цвета',
    text: 'Используем высокоплотный органический трикотаж и японский нейлон ripstop с реактивным глубоким чёрным окрашиванием, устойчивым к выцветанию.',
  },
  {
    index: '03.',
    title: 'Ограниченные выпуски',
    text: 'Каждая капсула отшивается небольшими партиями с индивидуальным контролем герметичности швов, молний и плотности манжет.',
  },
] as const;

export function AboutView({ onOpenShop }: AboutViewProps) {
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <section className="grid grid-cols-1 items-stretch border border-[#242429] bg-[#0D0D10] lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col justify-between p-8 sm:p-10 lg:p-14">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A9AA3]">
              Манифест бренда
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold uppercase leading-[0.98] tracking-[0.03em] text-white sm:text-5xl">
              Монохромная архитектура повседневной одежды
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-[1.75] text-[#C2C2CA]">
              NOIRÉ создаёт технологичный стритвир на стыке утилитарного кроя и минимализма.
              Наши вещи рассчитаны на резкую смену погоды, интенсивный ритм мегаполиса и долгую
              службу вне краткосрочных трендов.
            </p>
          </div>

          <div className="mt-10">
            <button
              type="button"
              onClick={onOpenShop}
              className="inline-flex items-center gap-4 border border-white/80 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
            >
              <span>Перейти в каталог</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <div className="relative min-h-[340px] border-t border-[#242429] bg-[#0B0B0D] lg:min-h-[460px] lg:border-l lg:border-t-0">
          <img
            src={HERO_IMAGE}
            alt="Студия NOIRÉ — верхняя одежда тёмной коллекции"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[76%_16%]"
          />
        </div>
      </section>

      {/* Hairline specification strip */}
      <section
        aria-label="Технические показатели материалов"
        className="mt-12 grid grid-cols-2 border-y border-[#222227] divide-y divide-[#222227] lg:grid-cols-4 lg:divide-x lg:divide-y-0"
      >
        {SPECS.map((spec) => (
          <div key={spec.label} className="px-4 py-8 lg:px-8">
            <p className="font-display text-3xl font-medium tracking-[0.02em] text-white tabular-nums sm:text-4xl">
              {spec.value}
            </p>
            <p className="mt-2 text-[12px] leading-snug text-[#9B9BA3]">{spec.label}</p>
          </div>
        ))}
      </section>

      {/* Editorial numbered principles */}
      <section className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
        {PRINCIPLES.map((item) => (
          <div key={item.index} className="border-t border-[#26262C] pt-6">
            <span className="text-[12px] font-medium tracking-[0.16em] text-[#8E8E97]">
              {item.index}
            </span>
            <h2 className="mt-3 text-base font-semibold tracking-[0.02em] text-white">
              {item.title}
            </h2>
            <p className="mt-3 text-[14px] leading-[1.7] text-[#A8A8B2]">{item.text}</p>
          </div>
        ))}
      </section>

      {/* Flagship contact line */}
      <section className="mt-16 border-t border-[#222227] pt-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E97]">
              Флагманский шоурум
            </p>
            <p className="mt-2 text-[14px] text-white">Москва, Столешников пер., 11</p>
            <p className="mt-1 text-[13px] text-[#9A9AA3]">Ежедневно, 11:00 — 22:00</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E97]">
              Клиентский сервис
            </p>
            <p className="mt-2 text-[14px] text-white">support@noire-wear.com</p>
            <p className="mt-1 text-[13px] text-[#9A9AA3] tabular-nums">+7 (495) 012-44-80</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8E8E97]">
              Отправка заказов
            </p>
            <p className="mt-2 text-[14px] text-white">В течение 24 часов</p>
            <p className="mt-1 text-[13px] text-[#9A9AA3]">
              Бесплатная доставка при заказе от 20 000 ₽
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
