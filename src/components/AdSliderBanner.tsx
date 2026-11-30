import { useEffect, useState } from 'react';
import {
  ChevronLeft, ChevronRight, ShoppingBag, Store, ExternalLink, Megaphone,
} from 'lucide-react';
import { useApp } from '@/context';
import { sponsoredAds } from '@/data/ads';
import { toFaDigits } from '@/lib/order';

const SLIDE_INTERVAL_MS = 5000;

export function AdSliderBanner() {
  const { isFa } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = sponsoredAds.length;

  useEffect(() => {
    if (paused || total <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, total]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <section
      aria-label={isFa ? 'تبلیغات و پیشنهادهای ویژه' : 'Sponsored Offers'}
      className="py-4 bg-stone-50 dark:bg-zinc-950"
    >
      <div className="max-w-7xl mx-auto px-5">
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative overflow-hidden rounded-2xl bg-white dark:bg-zinc-900/90 border border-zinc-200 dark:border-zinc-800 shadow-sm"
        >
          {/* Top utility bar */}
          <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-3 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-950/50">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              <Megaphone className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
              <span>{isFa ? 'تبلیغات و پیشنهاد خرید' : 'Sponsored Offer'}</span>
              <span className="text-zinc-400 dark:text-zinc-600">·</span>
              <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                {isFa
                  ? `${toFaDigits(activeIndex + 1)} / ${toFaDigits(total)}`
                  : `${activeIndex + 1} / ${total}`}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 me-2">
                {sponsoredAds.map((ad, idx) => (
                  <button
                    key={ad.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={isFa ? `اسلاید ${toFaDigits(idx + 1)}` : `Slide ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIndex
                        ? 'w-6 bg-primary-500'
                        : 'w-1.5 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={isFa ? goNext : goPrev}
                aria-label={isFa ? 'بنر قبلی' : 'Previous banner'}
                className="w-7 h-7 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-300 dark:hover:border-zinc-600 flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={isFa ? goPrev : goNext}
                aria-label={isFa ? 'بنر بعدی' : 'Next banner'}
                className="w-7 h-7 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-300 dark:hover:border-zinc-600 flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal sliding track (dir="ltr" ensures consistent slide physics) */}
          <div className="overflow-hidden" dir="ltr">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {sponsoredAds.map((ad) => (
                <div
                  key={ad.id}
                  dir={isFa ? 'rtl' : 'ltr'}
                  className="w-full shrink-0 p-6 sm:px-8 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  {/* 1. Product Name, then 2. Seller / Brand */}
                  <div className="space-y-2.5 max-w-3xl">
                    <h3 className="text-base sm:text-lg font-extrabold text-zinc-950 dark:text-zinc-50 leading-relaxed">
                      {isFa ? ad.title.fa : ad.title.en}
                    </h3>

                    <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-primary-700 dark:text-primary-400">
                      <Store className="w-4 h-4 shrink-0" />
                      <span>
                        {isFa ? `فروشنده: ${ad.seller.fa}` : `Seller: ${ad.seller.en}`}
                      </span>
                    </div>
                  </div>

                  {/* 3. Buy Button */}
                  <a
                    href={ad.url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors duration-150 whitespace-nowrap"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isFa ? 'بخر' : 'Buy Now'}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Subtle progress dots for mobile */}
          <div className="flex sm:hidden items-center justify-center gap-1.5 pb-3">
            {sponsoredAds.map((ad, idx) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={isFa ? `اسلاید ${toFaDigits(idx + 1)}` : `Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-5 bg-primary-500' : 'w-1.5 bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
