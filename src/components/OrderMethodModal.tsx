import { useEffect } from 'react';
import { X, Globe, Send } from 'lucide-react';
import { useApp } from '@/context';
import { BALE_ORDER_BOT } from '@/i18n';

interface Props {
  open: boolean;
  onClose: () => void;
  onSiteOrder: () => void;
}

export function OrderMethodModal({ open, onClose, onSiteOrder }: Props) {
  const { t } = useApp();
  const o = t.order;

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-method-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-zinc-950/75 backdrop-blur-sm" />

      <div
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl animate-fade-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h3 id="order-method-title" className="text-lg font-extrabold text-zinc-950 dark:text-zinc-50">
              {o.methodTitle}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{o.methodSubtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          {/* Site order */}
          <button
            onClick={onSiteOrder}
            className="group w-full flex items-center gap-4 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-primary-500 dark:hover:border-primary-500 bg-stone-50/70 dark:bg-zinc-800/40 transition-colors duration-150 text-start"
          >
            <div className="w-11 h-11 rounded-xl bg-primary-500 text-zinc-950 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50">{o.methodSite}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{o.methodSiteDesc}</div>
            </div>
          </button>

          {/* Bale order */}
          <a
            href={BALE_ORDER_BOT}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="group w-full flex items-center gap-4 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-primary-500 dark:hover:border-primary-500 bg-stone-50/70 dark:bg-zinc-800/40 transition-colors duration-150"
          >
            <div className="w-11 h-11 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50">{o.methodBale}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{o.methodBaleDesc}</div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
