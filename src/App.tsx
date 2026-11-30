import { useState, useEffect, useCallback } from 'react';
import { AppProvider } from '@/context';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Services } from '@/components/Services';
import { OfferBanner } from '@/components/OfferBanner';
import { GoogleFollow } from '@/components/GoogleFollow';
import { About } from '@/components/About';
import { Process } from '@/components/Process';
import { FAQ } from '@/components/FAQ';
import { CTA } from '@/components/CTA';
import { Footer } from '@/components/Footer';
import { OrderMethodModal } from '@/components/OrderMethodModal';
import { OrderPage } from '@/components/OrderPage';
import { TrackPage } from '@/components/TrackPage';
import { AdSliderBanner } from '@/components/AdSliderBanner';
import { CornerAdPopup } from '@/components/CornerAdPopup';

type Route = 'home' | 'order' | 'track';

function parseHash(): { route: Route; code?: string } {
  if (typeof window === 'undefined') return { route: 'home' };
  const hash = window.location.hash.replace(/^#/, '');
  if (hash.startsWith('/order')) return { route: 'order' };
  if (hash.startsWith('/track')) {
    const idx = hash.indexOf('?code=');
    const code = idx >= 0 ? decodeURIComponent(hash.slice(idx + 6)) : undefined;
    return { route: 'track', code };
  }
  return { route: 'home' };
}

function AppContent() {
  const initial = parseHash();
  const [route, setRoute] = useState<Route>(initial.route);
  const [methodOpen, setMethodOpen] = useState(false);
  const [trackCode, setTrackCode] = useState<string | undefined>(initial.code);
  const [selectedServiceId, setSelectedServiceId] = useState<string | undefined>();
  const [orderKey, setOrderKey] = useState(0);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setRoute(next.route);
      if (next.code) setTrackCode(next.code);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: Route, code?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'home') {
      window.location.hash = '/';
    } else if (nextRoute === 'order') {
      window.location.hash = '/order';
    } else if (nextRoute === 'track') {
      window.location.hash = code ? `/track?code=${encodeURIComponent(code)}` : '/track';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openOrder = (serviceId?: string) => {
    setSelectedServiceId(serviceId);
    setMethodOpen(true);
  };

  const goOrder = () => {
    setMethodOpen(false);
    setOrderKey((k) => k + 1);
    navigate('order');
  };

  const goTrack = (code?: string) => {
    setTrackCode(code);
    navigate('track', code);
  };

  const goHome = () => {
    setSelectedServiceId(undefined);
    navigate('home');
  };

  const handleNewOrder = () => {
    setSelectedServiceId(undefined);
    setOrderKey((k) => k + 1);
    setMethodOpen(false);
    navigate('order');
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-200">
      <Navbar
        onOrder={() => openOrder()}
        onTrack={() => goTrack()}
        onHome={goHome}
        route={route}
      />

      <main>
        {route === 'home' && (
          <>
            <Hero onOrder={() => openOrder()} />
            <Services onOrder={(id) => openOrder(id)} />
            <OfferBanner onOrder={() => openOrder()} />
            <AdSliderBanner />
            <GoogleFollow />
            <About />
            <Process />
            <FAQ />
            <CTA onOrder={() => openOrder()} />
          </>
        )}
        {route === 'order' && (
          <OrderPage
            key={orderKey}
            initialServiceId={selectedServiceId}
            onTrack={goTrack}
            onNewOrder={handleNewOrder}
          />
        )}
        {route === 'track' && (
          <TrackPage
            initialCode={trackCode}
            onHome={goHome}
            onNewOrder={handleNewOrder}
          />
        )}
      </main>

      <Footer onHome={goHome} />

      <OrderMethodModal
        open={methodOpen}
        onClose={() => setMethodOpen(false)}
        onSiteOrder={goOrder}
      />

      <CornerAdPopup />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
