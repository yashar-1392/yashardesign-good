import { useState, useMemo, useRef, useEffect } from 'react';
import { Info, GraduationCap, Search, X, ArrowUpLeft, ArrowUpRight, Share2 } from 'lucide-react';
import { useApp } from '@/context';
import { services, serviceCategoryMap, type Service, type ServiceCategory } from '@/i18n';
import { Icon } from '@/components/Icon';
import { StudentDiscountModal } from '@/components/StudentDiscountModal';
import { ServiceShareModal } from '@/components/ServiceShareModal';

interface ServicesProps {
  onOrder: (serviceId?: string) => void;
}

const CATEGORY_KEYS: ServiceCategory[] = ['all', 'web', 'design', 'media', 'ai'];

export function Services({ onOrder }: ServicesProps) {
  const { t, isFa } = useApp();
  const [modalService, setModalService] = useState<Service | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareServiceId, setShareServiceId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('all');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const catMatch = category === 'all' || serviceCategoryMap[s.id] === category;
      if (!catMatch) return false;
      if (!q) return true;
      const fields = [s.title.fa, s.title.en, s.desc.fa, s.desc.en, s.details.fa, s.details.en];
      return fields.some((f) => f.toLowerCase().includes(q));
    });
  }, [query, category]);

  const openShare = (serviceId: string = 'all') => {
    setShareServiceId(serviceId);
    setShareOpen(true);
  };

  return (
    <section id="services" className="py-20 sm:py-24 bg-white dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-5">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-wider text-primary-600 dark:text-primary-400 mb-2">
              {isFa ? '۰۱. قابلیت‌ها و تعرفه‌ها' : '01. Capabilities & Pricing'}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight text-balance">
              {t.services.title}
            </h2>
            <p className="text-base text-zinc-600 dark:text-zinc-400 mt-2 max-w-xl">
              {t.services.subtitle}
            </p>
          </div>

          {/* Search input + Share Services button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
            <div className="relative w-full sm:w-72">
              <Search className="absolute top-1/2 -translate-y-1/2 ltr:left-3.5 rtl:right-3.5 w-4 h-4 text-zinc-400 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.services.searchPlaceholder}
                aria-label={t.services.searchPlaceholder}
                className="w-full rounded-xl bg-stone-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 ltr:pl-10 rtl:pr-10 ltr:pr-9 rtl:pl-9 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-primary-500 transition-colors"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => openShare('all')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-800 dark:text-zinc-100 bg-stone-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-primary-500/70 hover:text-primary-700 dark:hover:text-primary-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-4 h-4" />
              <span>{t.services.shareButton}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Segmented Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8">
          <div
            role="tablist"
            aria-label={t.services.title}
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-stone-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800"
          >
            {CATEGORY_KEYS.map((key) => {
              const active = category === key;
              return (
                <button
                  key={key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(key)}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {t.services.categories[key]}
                </button>
              );
            })}
          </div>
        </div>

        {/* No results */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 py-14 px-6 text-center">
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-3">
              {t.services.noResults}
            </p>
            <button
              onClick={() => { setQuery(''); setCategory('all'); }}
              className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
            >
              {t.services.categories.all}
            </button>
          </div>
        ) : (
          /* Hairline Service Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((s) => {
              const hasStudent = !s.custom && s.studentPrice.fa !== '';
              return (
                <article
                  key={s.id}
                  className={`group flex flex-col justify-between rounded-2xl p-6 border transition-colors duration-150 ${
                    s.soon
                      ? 'bg-stone-50/70 dark:bg-zinc-900/30 border-zinc-200/70 dark:border-zinc-800/60 opacity-75'
                      : 'bg-stone-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 hover:border-primary-500/60 dark:hover:border-primary-500/50'
                  }`}
                >
                  <div>
                    {/* Top bar: Icon + Details & Share triggers */}
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-zinc-900/5 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/60 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                        <Icon name={s.icon} className="w-5 h-5" />
                      </div>

                      {!s.soon && (
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => openShare(s.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors py-1"
                            title={t.services.shareButton}
                            aria-label={`${t.services.shareButton} ${isFa ? s.title.fa : s.title.en}`}
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setModalService(s)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 py-1"
                          >
                            <Info className="w-3.5 h-3.5" />
                            <span>{t.services.infoBadge}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Title & Description */}
                    <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 mb-2 leading-snug">
                      {isFa ? s.title.fa : s.title.en}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-6 line-clamp-2">
                      {isFa ? s.desc.fa : s.desc.en}
                    </p>
                  </div>

                  {/* Pricing & Quick Order */}
                  <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 space-y-2.5">
                    {s.soon ? (
                      <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {t.services.soon}
                      </div>
                    ) : s.custom ? (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-accent-600 dark:text-accent-400">
                          {t.services.customQuote}
                        </span>
                        <button
                          onClick={() => onOrder(s.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 dark:text-zinc-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{t.services.orderThis}</span>
                          {isFa ? <ArrowUpLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="text-zinc-500 dark:text-zinc-400 shrink-0">
                            {t.services.standardLabel}
                          </span>
                          <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100 tabular-nums">
                            {isFa ? s.price.fa : s.price.en}
                            {isFa && <span className="text-[11px] font-normal text-zinc-400 ms-1">{t.services.currency}</span>}
                          </span>
                        </div>

                        {hasStudent && (
                          <div className="flex items-baseline justify-between gap-2 text-xs">
                            <span className="inline-flex items-center gap-1 text-primary-700 dark:text-primary-400 shrink-0">
                              <GraduationCap className="w-3.5 h-3.5" />
                              <span>{t.services.studentLabel}</span>
                            </span>
                            <span className="font-bold text-sm text-primary-700 dark:text-primary-300 tabular-nums">
                              {isFa ? s.studentPrice.fa : s.studentPrice.en}
                              {isFa && <span className="text-[11px] font-normal text-primary-500/70 ms-1">{t.services.currency}</span>}
                            </span>
                          </div>
                        )}

                        <div className="pt-2 flex items-center justify-between gap-3">
                          <button
                            onClick={() => setModalService(s)}
                            className="text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap"
                          >
                            {t.services.infoBadge}
                          </button>
                          <button
                            onClick={() => onOrder(s.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 dark:text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>{t.services.orderThis}</span>
                            {isFa ? <ArrowUpLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Service info modal */}
      <StudentDiscountModal
        service={modalService}
        onClose={() => setModalService(null)}
        onOrder={(id) => onOrder(id)}
      />

      {/* Service share modal */}
      <ServiceShareModal
        open={shareOpen}
        initialServiceId={shareServiceId}
        onClose={() => setShareOpen(false)}
      />
    </section>
  );
}
