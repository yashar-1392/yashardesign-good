import { useState } from 'react';
import { ShoppingBag, ArrowDown, Layers } from 'lucide-react';
import { useApp } from '@/context';
import { services } from '@/i18n';
import { toFaDigits } from '@/lib/order';
import { ServiceTicker } from '@/components/ServiceTicker';
import heroStudioImg from '@/assets/images/hero_creative_studio_1795786914586.jpg';

interface HeroProps {
  onOrder: () => void;
}

export function Hero({ onOrder }: HeroProps) {
  const { t, isFa } = useApp();
  const [imgError, setImgError] = useState(false);

  const activeCount = services.filter((s) => !s.soon).length;

  const stats = [
    { value: '+۶۰', valueEn: '+60', label: t.hero.stat1 },
    { value: '۱۰۰٪', valueEn: '100%', label: t.hero.stat2 },
    { value: toFaDigits(activeCount), valueEn: String(activeCount), label: t.hero.stat3 },
    { value: '۷/۲۴', valueEn: '24/7', label: t.hero.stat4 },
  ];

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 lg:pt-32 lg:pb-20 bg-stone-50 dark:bg-zinc-950 border-b border-zinc-200/70 dark:border-zinc-800/70"
    >
      <div className="absolute inset-0 grid-pattern opacity-70 dark:opacity-50 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-5">
        {/* 2-Column Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Narrative Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-medium text-primary-700 dark:text-primary-400 mb-4 tracking-wide">
              {t.hero.badge}
            </p>

            <h1
              className="font-extrabold tracking-tight leading-[1.08] text-balance mb-5"
              style={{ fontSize: 'clamp(2.5rem, 4.8vw, 4.25rem)' }}
            >
              <span className="text-zinc-950 dark:text-zinc-50">{t.hero.title1}</span>{' '}
              <span className="text-gradient">{t.hero.title2}</span>
            </h1>

            <div className="mb-5">
              <ServiceTicker />
            </div>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed mb-8 max-w-2xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                onClick={onOrder}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t.hero.cta1}</span>
              </button>

              <a
                href="#services"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>{t.hero.cta2}</span>
                <ArrowDown className="w-4 h-4 transition-transform duration-150 group-hover:translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Visual Showcase Column */}
          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900">
              {!imgError ? (
                <>
                  <img
                    src={heroStudioImg}
                    alt={isFa ? 'محیط استودیو طراحی و مهندسی یاشار دیزاین' : 'Yashar Design digital studio workspace'}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-zinc-950/15 to-transparent" />
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-900 text-zinc-400 p-6 text-center">
                  <Layers className="w-10 h-10 text-primary-500" />
                  <span className="text-sm font-medium text-zinc-200">
                    {isFa ? 'استودیو یاشار دیزاین' : 'Yashar Design Studio'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Studio Metrics Strip */}
        <div className="mt-14 pt-8 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col">
              <div className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 tabular-nums tracking-tight">
                {isFa ? s.value : s.valueEn}
              </div>
              <div className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
