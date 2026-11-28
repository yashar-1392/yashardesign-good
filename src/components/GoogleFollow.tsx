import { useState, useEffect } from 'react';
import { ExternalLink, X, BookOpen } from 'lucide-react';
import { useApp } from '@/context';
import { GOOGLE_FOLLOW_URL } from '@/i18n';

export function GoogleFollow() {
  const { t, isFa } = useApp();
  const g = t.googleFollow;
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (guideOpen) {
      document.body.style.overflow = 'hidden';
      const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setGuideOpen(false); };
      window.addEventListener('keydown', onKey);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', onKey);
      };
    }
  }, [guideOpen]);

  const steps = [g.step1, g.step2, g.step3];

  return (
    <section className="py-10 bg-stone-50 dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-5">
        <div className="rounded-2xl bg-white dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
              Google Discover / Source Preferences
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight mb-2">
              {g.title}
            </h3>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {g.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={GOOGLE_FOLLOW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors duration-150 whitespace-nowrap"
            >
              <span>{g.cta}</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-700 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors duration-150 whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>{g.guideButton}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Guide modal */}
      {guideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-guide-title"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setGuideOpen(false)}
        >
          <div className="absolute inset-0 bg-zinc-950/75 backdrop-blur-sm" />

          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 id="google-guide-title" className="text-base font-bold text-zinc-950 dark:text-zinc-50">
                  {g.guideTitle}
                </h3>
              </div>
              <button
                onClick={() => setGuideOpen(false)}
                className="w-8 h-8 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <ol className="space-y-4">
                {steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-3.5">
                    <span className="shrink-0 w-7 h-7 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs font-bold tabular-nums flex items-center justify-center">
                      {isFa ? ['۱', '۲', '۳'][i] : i + 1}
                    </span>
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed pt-0.5">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>

              <a
                href={GOOGLE_FOLLOW_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setGuideOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors"
              >
                <span>{g.cta}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
