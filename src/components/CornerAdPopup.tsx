import { useEffect, useState } from 'react';
import { X, ShoppingBag, Store, ExternalLink, Megaphone } from 'lucide-react';
import { useApp } from '@/context';
import { sponsoredAds } from '@/data/ads';

const SHOW_DELAY_MS = 3000;
const ROTATE_INTERVAL_MS = 5000;

export function CornerAdPopup() {
  const { isFa } = useApp();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Appear 3 seconds after entering the site
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Rotate cleanly every 5 seconds while visible
  useEffect(() => {
    if (!visible || dismissed || paused || sponsoredAds.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % sponsoredAds.length);
    }, ROTATE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [visible, dismissed, paused]);

  if (!visible || dismissed) return null;

  return (
    <aside
      aria-label={isFa ? 'پیشنهاد تبلیغاتی' : 'Sponsored Recommendation'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="fixed bottom-4 start-4 sm:bottom-5 sm:start-5 z-40 w-[calc(100vw-2rem)] max-w-[320px] rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-fade-up"
    >
      {/* Compact Header with Close (X) button */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-950/60">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
          <Megaphone className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
          <span>{isFa ? 'پیشنهاد ویژه' : 'Sponsored'}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {sponsoredAds.map((ad, idx) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={isFa ? `تبلیغ ${idx + 1}` : `Ad ${idx + 1}`}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-4 bg-primary-500' : 'w-1 bg-zinc-300 dark:bg-zinc-700'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={isFa ? 'بستن تبلیغ' : 'Close ad'}
            className="w-6 h-6 rounded-md text-zinc-500 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sliding content viewport */}
      <div className="overflow-hidden" dir="ltr">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {sponsoredAds.map((ad) => (
            <div
              key={ad.id}
              dir={isFa ? 'rtl' : 'ltr'}
              className="w-full shrink-0 p-3.5 space-y-2.5"
            >
              {/* 1. Product Name */}
              <p className="text-xs font-bold text-zinc-950 dark:text-zinc-50 leading-relaxed line-clamp-3">
                {isFa ? ad.title.fa : ad.title.en}
              </p>

              {/* 2. Seller / Brand */}
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-primary-700 dark:text-primary-400">
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span>{isFa ? ad.seller.fa : ad.seller.en}</span>
              </div>

              {/* 3. Buy Button */}
              <a
                href={ad.url}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{isFa ? 'بخر' : 'Buy'}</span>
                <ExternalLink className="w-3 h-3 opacity-80" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
