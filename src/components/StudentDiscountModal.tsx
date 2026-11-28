import { useEffect } from 'react';
import { X, GraduationCap, ShoppingBag, ArrowLeft, ArrowRight } from 'lucide-react';
import { useApp } from '@/context';
import type { Service } from '@/i18n';
import { Icon } from '@/components/Icon';

interface Props {
  service: Service | null;
  onClose: () => void;
  onOrder: (serviceId: string) => void;
}

export function StudentDiscountModal({ service, onClose, onOrder }: Props) {
  const { t, isFa } = useApp();
  const m = t.serviceInfo;

  useEffect(() => {
    if (service) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
  }, [service, onClose]);

  if (!service) return null;

  const hasStudentPrice = !service.custom && service.studentPrice.fa !== '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-zinc-950/75 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-primary-500/15 border border-primary-500/25 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
              <Icon name={service.icon} className="w-5 h-5" />
            </div>
            <div>
              <h3 id="service-modal-title" className="text-lg font-extrabold text-zinc-950 dark:text-zinc-50 leading-snug">
                {isFa ? service.title.fa : service.title.en}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {m.subtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            {isFa ? service.details.fa : service.details.en}
          </p>

          {/* Pricing */}
          {hasStudentPrice ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-stone-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 p-4">
                <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                  {m.standardPrice}
                </div>
                <div className="text-base font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                  {isFa ? service.price.fa : service.price.en}
                  {isFa && <span className="text-xs font-normal text-zinc-400 ms-1">{m.currency}</span>}
                </div>
              </div>

              <div className="rounded-xl bg-primary-50/70 dark:bg-primary-950/25 border border-primary-300/70 dark:border-primary-800/60 p-4">
                <div className="flex items-center gap-1.5 text-xs font-medium text-primary-700 dark:text-primary-400 mb-1">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{m.studentPriceLabel}</span>
                </div>
                <div className="text-base font-extrabold text-primary-700 dark:text-primary-300 tabular-nums">
                  {isFa ? service.studentPrice.fa : service.studentPrice.en}
                  {isFa && <span className="text-xs font-normal text-primary-500/80 ms-1">{m.currency}</span>}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-stone-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 p-4 text-sm font-semibold text-accent-600 dark:text-accent-400">
              {isFa ? service.price.fa : service.price.en}
            </div>
          )}

          {/* Student discount note */}
          {hasStudentPrice && (
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                <GraduationCap className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                <h4>{m.studentSection}</h4>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {m.studentDesc}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {m.studentNote}
              </p>
            </div>
          )}

          {/* CTA */}
          <button
            onClick={() => {
              const id = service.id;
              onClose();
              onOrder(id);
            }}
            className="group w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm sm:text-base font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors duration-150"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{m.cta}</span>
            {isFa ? (
              <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
            ) : (
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
