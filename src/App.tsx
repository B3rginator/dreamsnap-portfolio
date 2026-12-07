import { useCallback, useEffect, useMemo, useState } from 'react';
import { Album } from './components/Album';
import { Cover } from './components/Cover';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader, NAV_ITEMS } from './components/SiteHeader';
import { SnapDialog } from './components/SnapDialog';
import { TrophyShelf } from './components/TrophyShelf';
import { useActiveSection } from './hooks/useActiveSection';
import { useDreamSnaps } from './hooks/useDreamSnaps';
import { useTheme } from './hooks/useTheme';
import { computeMetrics } from './lib/metrics';
import type { DreamSnap } from './data';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

function App() {
  const { dreamsnaps, loading, loadError, invalidCount } = useDreamSnaps();
  const { rendered, toggle } = useTheme();
  const activeId = useActiveSection(SECTION_IDS);
  const metrics = useMemo(() => computeMetrics(dreamsnaps), [dreamsnaps]);

  // The dialog keeps showing the last snap while it animates out, then lets go of it.
  const [dialogSnap, setDialogSnap] = useState<DreamSnap | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const openSnap = useCallback((snap: DreamSnap) => {
    setDialogSnap(snap);
    setDialogOpen(true);
  }, []);
  const closeSnap = useCallback(() => setDialogOpen(false), []);

  useEffect(() => {
    if (dialogOpen || !dialogSnap) {
      return;
    }
    const timer = window.setTimeout(() => setDialogSnap(null), 500);
    return () => window.clearTimeout(timer);
  }, [dialogOpen, dialogSnap]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader activeId={activeId} onToggleTheme={toggle} scheme={rendered} />
      <main id="main" tabIndex={-1}>
        <Cover
          invalidCount={invalidCount}
          loadError={loadError}
          loading={loading}
          metrics={metrics}
          onOpen={openSnap}
        />
        <Album dreamsnaps={dreamsnaps} loadError={loadError} loading={loading} onOpen={openSnap} />
        <TrophyShelf
          dreamsnaps={dreamsnaps}
          loadError={loadError}
          loading={loading}
          onOpen={openSnap}
        />
      </main>
      <SiteFooter />
      <SnapDialog onClose={closeSnap} open={dialogOpen} snap={dialogSnap} />
    </>
  );
}

export default App;
