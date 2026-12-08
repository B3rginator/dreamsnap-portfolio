import { useCallback, useMemo, useState } from 'react';
import type { DreamSnap } from './data';
import { Collection } from './components/Collection';
import { Footer } from './components/Footer';
import { HallOfFame } from './components/HallOfFame';
import { Hero } from './components/Hero';
import { Lightbox, type LightboxState } from './components/Lightbox';
import { StatsRibbon } from './components/StatsRibbon';
import { TopBar } from './components/TopBar';
import { useDreamSnaps } from './hooks/useDreamSnaps';
import { useTheme } from './hooks/useTheme';
import { computeMetrics, NO_SNAPS } from './lib/metrics';

function App() {
  const data = useDreamSnaps();
  const { scheme, toggle } = useTheme();
  const [lightbox, setLightbox] = useState<LightboxState>(null);

  const loading = data.status === 'loading';
  const error = data.status === 'error' ? data.message : '';
  const dreamsnaps = data.status === 'ready' ? data.dreamsnaps : NO_SNAPS;
  const invalidCount = data.status === 'ready' ? data.invalidCount : 0;
  const metrics = useMemo(() => computeMetrics(dreamsnaps), [dreamsnaps]);

  const openLightbox = useCallback((snap: DreamSnap, items: DreamSnap[]) => {
    const index = items.findIndex((item) => item.id === snap.id);
    setLightbox({ items, index: Math.max(0, index), open: true });
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <TopBar onToggleTheme={toggle} scheme={scheme} />

      <main id="main-content" tabIndex={-1}>
        <Hero
          best={metrics.bestRankingSnap}
          failed={Boolean(error)}
          loading={loading}
          onOpen={(snap) => openLightbox(snap, [snap])}
        />
        <StatsRibbon error={error} invalidCount={invalidCount} loading={loading} metrics={metrics} />
        <Collection dreamsnaps={dreamsnaps} loading={loading} onOpen={openLightbox} />
        <HallOfFame dreamsnaps={dreamsnaps} loading={loading} onOpen={openLightbox} />
      </main>

      <Footer />

      <Lightbox
        onClosed={() => setLightbox((state) => state && { ...state, open: false })}
        onExited={() => setLightbox((state) => (state && !state.open ? null : state))}
        onNavigate={(index) => setLightbox((state) => state && { ...state, index })}
        state={lightbox}
      />
    </>
  );
}

export default App;
