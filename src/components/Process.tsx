import { useApp } from '@/context';
import { processSteps } from '@/i18n';
import { toFaDigits } from '@/lib/order';

export function Process() {
  const { t, isFa } = useApp();

  return (
    <section id="process" className="py-20 sm:py-24 bg-stone-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-5">
        {/* Header */}
        <div className="mb-12">
          <p className="text-xs font-semibold tracking-wider text-primary-600 dark:text-primary-400 mb-2">
            {isFa ? '۰۳. متدولوژی اجرا' : '03. Execution Pipeline'}
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight text-balance">
            {t.process.title}
          </h2>
          <p className="text-base text-zinc-600 dark:text-zinc-400 mt-2">
            {t.process.subtitle}
          </p>
        </div>

        {/* 7-step architectural strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {processSteps.map((step, i) => {
            const numFormatted = isFa
              ? `۰${toFaDigits(i + 1)}`
              : `0${i + 1}`;
            return (
              <div
                key={i}
                className="flex flex-col justify-between rounded-2xl p-5 bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 hover:border-primary-500/60 transition-colors duration-150"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-xs font-bold text-primary-600 dark:text-primary-400 tabular-nums">
                    {numFormatted}
                  </span>
                  <span className="w-6 h-[1px] bg-zinc-200 dark:bg-zinc-800" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-zinc-50 mb-1.5">
                    {isFa ? step.title.fa : step.title.en}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {isFa ? step.desc.fa : step.desc.en}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
