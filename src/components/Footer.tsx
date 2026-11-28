import { Send, Globe } from 'lucide-react';
import { useApp } from '@/context';
import { BALE_CHANNEL, BALE_ORDER_BOT, services } from '@/i18n';

interface FooterProps {
  onHome: () => void;
}

export function Footer({ onHome }: FooterProps) {
  const { t, isFa } = useApp();

  const quickLinks = [
    { label: t.nav.home, action: onHome },
    { label: t.nav.services, href: '#services' },
    { label: t.nav.about, href: '#about' },
    { label: t.nav.process, href: '#process' },
    { label: t.nav.faq, href: '#faq' },
  ];

  const topServices = services.slice(0, 6);

  return (
    <footer className="bg-zinc-950 border-t border-zinc-800/80 text-zinc-300">
      <div className="max-w-7xl mx-auto px-5 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <img
                src="/assets/aistudio/__________________dfae9b53.jpg"
                alt={isFa ? 'لوگوی یاشار دیزاین' : 'Yashar Design Logo'}
                className="w-9 h-9 rounded-lg object-cover bg-black border border-primary-500/35 shadow-sm"
              />
              <span className="font-bold text-base text-zinc-50">
                {isFa ? 'یاشار دیزاین' : 'Yashar Design'}
              </span>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed mb-5 max-w-xs">
              {t.footer.desc}
            </p>
            <div className="flex gap-2.5">
              <a
                href={BALE_CHANNEL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg border border-zinc-800 bg-zinc-900 hover:border-primary-500/60 flex items-center justify-center text-zinc-400 hover:text-primary-400 transition-colors"
                aria-label="Bale Channel"
              >
                <Send className="w-4 h-4" />
              </a>
              <a
                href={BALE_ORDER_BOT}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg border border-zinc-800 bg-zinc-900 hover:border-primary-500/60 flex items-center justify-center text-zinc-400 hover:text-primary-400 transition-colors"
                aria-label="Order Bot"
              >
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-100 mb-4">
              {t.footer.quickLinks}
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((l, i) => (
                <li key={i}>
                  {l.action ? (
                    <button
                      onClick={l.action}
                      className="text-sm text-zinc-400 hover:text-primary-400 transition-colors"
                    >
                      {l.label}
                    </button>
                  ) : (
                    <a
                      href={l.href}
                      className="text-sm text-zinc-400 hover:text-primary-400 transition-colors"
                    >
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-100 mb-4">
              {t.footer.services}
            </h4>
            <ul className="space-y-2.5">
              {topServices.map((s) => (
                <li key={s.id}>
                  <a
                    href="#services"
                    className="text-sm text-zinc-400 hover:text-primary-400 transition-colors line-clamp-1"
                  >
                    {isFa ? s.title.fa : s.title.en}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-100 mb-4">
              {t.footer.contact}
            </h4>
            <div className="space-y-3">
              <a
                href={BALE_CHANNEL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-sm text-zinc-400 hover:text-primary-400 transition-colors"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span className="truncate font-mono text-xs">ble.ir/yashardesign</span>
              </a>
              <a
                href={BALE_ORDER_BOT}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-sm text-zinc-400 hover:text-primary-400 transition-colors"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span className="truncate font-mono text-xs">ble.ir/order_registration_bot</span>
              </a>
            </div>
          </div>
        </div>

        {/* Quiet Bottom bar */}
        <div className="mt-12 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p className="tabular-nums">
            © {new Date().getFullYear()} {isFa ? 'یاشار دیزاین' : 'Yashar Design'} — {t.footer.rights}
          </p>
          <p>
            {isFa ? 'استودیو طراحی و مهندسی دیجیتال' : 'Digital Design & Engineering Studio'}
          </p>
        </div>
      </div>
    </footer>
  );
}
