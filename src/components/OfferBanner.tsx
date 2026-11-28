import { Gift, ShoppingBag, ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '@/context';

interface OfferBannerProps {
  onOrder: () => void;
}

export function OfferBanner({ onOrder }: OfferBannerProps) {
  const { t, isFa } = useApp();

  return (
    <section className="py-12 bg-stone-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-5">
        <div className="relative overflow-hidden rounded-2xl bg-zinc-900 dark:bg-zinc-900 border border-zinc-800 p-8 sm:p-10">
          <div className="relative flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-5">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center text-primary-400">
                <Gift className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-50 tracking-tight mb-1.5">
                  {t.offer.title}
                </h3>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                  {t.offer.desc}
                </p>
              </div>
            </div>

            <button
              onClick={onOrder}
              className="shrink-0 group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors duration-150 whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.offer.cta.trim()}</span>
              {isFa ? (
                <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
              ) : (
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
