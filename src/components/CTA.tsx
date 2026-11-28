import { ShoppingBag, Send } from 'lucide-react';
import { useApp } from '@/context';
import { BALE_CHANNEL } from '@/i18n';

interface CTAProps {
  onOrder: () => void;
}

export function CTA({ onOrder }: CTAProps) {
  const { t } = useApp();

  return (
    <section className="py-20 bg-stone-50 dark:bg-zinc-950 border-t border-zinc-200/70 dark:border-zinc-800/70">
      <div className="max-w-5xl mx-auto px-5">
        <div className="relative overflow-hidden rounded-2xl bg-zinc-950 dark:bg-zinc-900 border border-zinc-800 p-10 sm:p-14 text-center">
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-50 tracking-tight mb-3 text-balance">
              {t.cta.title}
            </h2>
            <p className="text-base text-zinc-400 max-w-xl mx-auto mb-8 leading-relaxed">
              {t.cta.desc}
            </p>

            <div className="flex flex-col sm:flex-row gap-3.5 justify-center">
              <button
                onClick={onOrder}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors duration-150 whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t.cta.order}</span>
              </button>
              <a
                href={BALE_CHANNEL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-zinc-100 border border-zinc-700 hover:border-zinc-500 hover:bg-zinc-800/70 transition-colors duration-150 whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>{t.cta.channel}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
