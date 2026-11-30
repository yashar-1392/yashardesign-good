import { useState } from 'react';
import { CheckCircle2, Clock, Target, Compass } from 'lucide-react';
import { useApp } from '@/context';
import { services } from '@/i18n';
import { toFaDigits } from '@/lib/order';
import aboutCraftImg from '@/assets/images/about_craft_studio_1795786914799.jpg';

export function About() {
  const { t, isFa } = useApp();
  const [imgError, setImgError] = useState(false);

  const activeServicesCount = services.filter((s) => !s.soon).length;

  const features = [
    {
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      stat: isFa ? '+۶۰' : '+60',
      title: t.about.s1Title,
      desc: t.about.s1Desc,
    },
    {
      icon: <CheckCircle2 className="w-5 h-5 text-primary-600 dark:text-primary-400" />,
      stat: isFa ? '۱۰۰٪' : '100%',
      title: t.about.s2Title,
      desc: t.about.s2Desc,
    },
    {
      icon: <Clock className="w-5 h-5 text-accent-600 dark:text-accent-400" />,
      stat: isFa ? '۷/۲۴' : '24/7',
      title: t.about.s3Title,
      desc: t.about.s3Desc,
    },
    {
      icon: <Target className="w-5 h-5 text-primary-600 dark:text-primary-400" />,
      stat: isFa ? `${toFaDigits(activeServicesCount)}+` : `${activeServicesCount}+`,
      title: t.about.s4Title,
      desc: t.about.s4Desc,
    },
  ];

  return (
    <section id="about" className="py-20 sm:py-24 bg-white dark:bg-zinc-950 border-y border-zinc-200/70 dark:border-zinc-800/70">
      <div className="max-w-7xl mx-auto px-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          {/* Narrative + Craft Photo */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-semibold tracking-wider text-primary-600 dark:text-primary-400 mb-2">
                {isFa ? '۰۲. هویت استودیو' : '02. Studio Philosophy'}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 dark:text-zinc-50 tracking-tight mb-3 text-balance">
                {t.about.title}
              </h2>
              <p className="text-lg sm:text-xl font-bold text-gradient mb-4">
                {t.about.slogan}
              </p>
              <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {t.about.subtitle}
              </p>
            </div>

            <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-900">
              {!imgError ? (
                <img
                  src={aboutCraftImg}
                  alt={isFa ? 'دقت و ظرافت طراحی در یاشار دیزاین' : 'Design precision tools at Yashar Design'}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-400">
                  <Compass className="w-8 h-8 text-primary-500" />
                  <span className="text-xs">{t.about.slogan}</span>
                </div>
              )}
            </div>
          </div>

          {/* 2x2 Architectural Pillars Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((f, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 bg-stone-50/60 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors duration-150"
              >
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/60 flex items-center justify-center">
                    {f.icon}
                  </div>
                  <span className="text-2xl font-extrabold text-zinc-950 dark:text-zinc-50 tabular-nums tracking-tight">
                    {f.stat}
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50 mb-1.5">
                    {f.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
