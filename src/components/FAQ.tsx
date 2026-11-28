import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useApp } from '@/context';
import { faqItems } from '@/i18n';

export function FAQ() {
  const { t, isFa } = useApp();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 sm:py-24 bg-white dark:bg-zinc-950 border-t border-zinc-200/70 dark:border-zinc-800/70">
      <div className="max-w-3xl mx-auto px-5">
        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-semibold tracking-wider text-primary-600 dark:text-primary-400 mb-2">
            {isFa ? '۰۴. پرسش‌های متداول' : '04. Common Questions'}
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight text-balance">
            {t.faq.title}
          </h2>
          <p className="text-base text-zinc-600 dark:text-zinc-400 mt-2">
            {t.faq.subtitle}
          </p>
        </div>

        {/* Accordion */}
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {faqItems.map((item, i) => {
            const isOpen = open === i;
            const panelId = `faq-panel-${i}`;
            return (
              <div key={i}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-4 py-5 text-start group"
                >
                  <span
                    className={`text-base font-semibold transition-colors duration-150 ${
                      isOpen
                        ? 'text-primary-700 dark:text-primary-400'
                        : 'text-zinc-900 dark:text-zinc-100 group-hover:text-primary-600 dark:group-hover:text-primary-400'
                    }`}
                  >
                    {isFa ? item.q.fa : item.q.en}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? 'text-primary-600 dark:text-primary-400 rotate-180'
                        : 'text-zinc-400'
                    }`}
                  />
                </button>
                <div
                  id={panelId}
                  className={`grid transition-all duration-200 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <p className="pb-5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {isFa ? item.a.fa : item.a.en}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
