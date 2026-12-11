import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { ACTIVE_PROMO_CODE } from '../data/products';

interface NewsletterBarProps {
  subscribedEmail: string | null;
  onSubscribe: (email: string) => void;
  onCopyPromo: () => void;
}

export function NewsletterBar({
  subscribedEmail,
  onSubscribe,
  onCopyPromo,
}: NewsletterBarProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Введите корректный адрес электронной почты.');
      return;
    }
    setError('');
    onSubscribe(cleaned);
    setEmail('');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ACTIVE_PROMO_CODE);
    } catch {
      // Clipboard write may be restricted in sandboxed frames.
    }
    setCopied(true);
    onCopyPromo();
    window.setTimeout(() => setCopied(false), 2400);
  };

  return (
    <section
      aria-labelledby="inner-circle-heading"
      className="border-t border-[#222227] bg-[#0A0A0C]"
    >
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 py-12 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-12 lg:py-14">
        <div className="max-w-md">
          <h2
            id="inner-circle-heading"
            className="text-[15px] font-medium uppercase tracking-[0.16em] text-white"
          >
            Войди в закрытый круг
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#9C9CA4]">
            Эксклюзивные дропы, ранний доступ к релизам и скидка 10% на первый заказ.
          </p>
        </div>

        <div className="w-full max-w-xl">
          {subscribedEmail ? (
            <div className="flex flex-col justify-between gap-4 border border-[#32323A] bg-[#101014] px-5 py-3.5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 text-[13px] text-[#E8E8EC]">
                <Check className="h-4 w-4 shrink-0 text-white" strokeWidth={1.75} />
                <span>
                  Подписка активна для <span className="font-medium text-white">{subscribedEmail}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 border border-white/70 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Скопировано</span>
                  </>
                ) : (
                  <>
                    <span>{ACTIVE_PROMO_CODE}</span>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </>
                )}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="flex flex-col border border-[#2F2F36] bg-[#0B0B0D] transition-colors focus-within:border-white/75 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Адрес электронной почты
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Введите ваш email"
                  autoComplete="email"
                  className="h-12 flex-1 bg-transparent px-4 text-[13px] text-white placeholder:text-[#7F7F88] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-3 border-t border-[#2F2F36] bg-[#0E0E11] px-7 text-[11px] font-medium uppercase tracking-[0.18em] text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-white hover:text-[#0A0A0C] sm:border-l sm:border-t-0 cursor-pointer"
                >
                  <span>Подписаться</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-2 text-xs text-[#E5A0A0]">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
