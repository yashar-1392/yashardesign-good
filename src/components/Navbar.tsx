import { useEffect, useState } from 'react';
import { Menu, X, Moon, Sun, Languages, ShoppingBag, PackageSearch } from 'lucide-react';
import { useApp } from '@/context';

interface NavbarProps {
  onOrder: () => void;
  onTrack: () => void;
  onHome: () => void;
  route: 'home' | 'order' | 'track';
}

export function Navbar({ onOrder, onTrack, onHome, route }: NavbarProps) {
  const { t, isFa, toggleLang, theme, toggleTheme } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (route !== 'home') {
      onHome();
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const links = [
    { href: '#home', label: t.nav.home, isHome: true },
    { href: '#services', label: t.nav.services },
    { href: '#about', label: t.nav.about },
    { href: '#process', label: t.nav.process },
    { href: '#faq', label: t.nav.faq },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-stone-50/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800/80'
          : 'bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary"
        className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-8"
      >
        {/* Zone 1: Clean Single-Line Brand Wordmark */}
        <button
          onClick={onHome}
          className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap rounded-lg py-1"
        >
          <img
            src="/assets/aistudio/__________________dfae9b53.jpg"
            alt={isFa ? 'لوگوی یاشار دیزاین' : 'Yashar Design Logo'}
            className="w-9 h-9 rounded-lg object-cover bg-black border border-zinc-800 dark:border-primary-500/35 shadow-sm transition-transform duration-150 group-hover:scale-105"
          />
          <span className="font-bold text-base tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap">
            {isFa ? 'یاشار دیزاین' : 'Yashar Design'}
          </span>
        </button>

        {/* Zone 2: Single-line navigation links */}
        <ul className="hidden lg:flex items-center gap-7">
          {links.map((l) => (
            <li key={l.href} className="shrink-0">
              <button
                onClick={() => (l.isHome ? (setMobileOpen(false), onHome()) : handleNavClick(l.href))}
                className="relative py-1 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors duration-150 whitespace-nowrap shrink-0 after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-primary-500 after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-150 after:origin-center"
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Zone 3: Actions + Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors duration-150 whitespace-nowrap shrink-0"
            aria-label={isFa ? 'Switch to English' : 'تغییر زبان به فارسی'}
          >
            <Languages className="w-4 h-4" />
            <span>{isFa ? 'EN' : 'فا'}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors duration-150 shrink-0"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            onClick={onTrack}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
              route === 'track'
                ? 'text-primary-600 dark:text-primary-400 bg-primary-500/10'
                : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70'
            }`}
          >
            <PackageSearch className="w-4 h-4" />
            <span>{t.nav.track}</span>
          </button>

          <button
            onClick={onOrder}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t.nav.order}</span>
          </button>

          <button
            onClick={() => setMobileOpen((p) => !p)}
            className="lg:hidden p-2 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70 transition-colors"
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden mx-4 mt-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden animate-fade-in">
          <ul className="flex flex-col p-2">
            {links.map((l) => (
              <li key={l.href}>
                <button
                  onClick={() => (l.isHome ? (setMobileOpen(false), onHome()) : handleNavClick(l.href))}
                  className="block w-full text-start px-4 py-3 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  {l.label}
                </button>
              </li>
            ))}
            <li>
              <button
                onClick={() => { onTrack(); setMobileOpen(false); }}
                className="flex items-center gap-2 w-full text-start px-4 py-3 rounded-xl text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <PackageSearch className="w-4 h-4" />
                {t.nav.track}
              </button>
            </li>
            <li className="p-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 mt-1">
              <button
                onClick={() => { onOrder(); setMobileOpen(false); }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-zinc-950 bg-primary-500 hover:bg-primary-400 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {t.nav.order}
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
