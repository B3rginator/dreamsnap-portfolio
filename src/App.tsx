import { useMemo, useState } from 'react';
import { ChallengeLog } from './components/ChallengeLog';
import { IconSprite } from './components/Icon';
import { Leaderboard } from './components/Leaderboard';
import { Library } from './components/Library';
import { METRIC_TABS, Overview } from './components/Overview';
import { SiteHeader } from './components/SiteHeader';
import { SnapDialog } from './components/SnapDialog';
import { useDreamSnaps } from './hooks/useDreamSnaps';
import { useSnapDialog } from './hooks/useSnapDialog';
import { useTheme } from './hooks/useTheme';
import { computeMetrics, type MetricKey } from './lib/insights';

function App() {
  const { dreamsnaps, loading, error, invalidCount } = useDreamSnaps();
  const theme = useTheme();
  const dialog = useSnapDialog();
  const [metric, setMetric] = useState<MetricKey>('score');
  const metrics = useMemo(() => computeMetrics(dreamsnaps), [dreamsnaps]);

  return (
    <div className="shell">
      <IconSprite />
      <a className="skip-link" href="#page-title">
        Skip to main content
      </a>
      <SiteHeader onChooseTheme={theme.choose} pref={theme.pref} systemTheme={theme.systemTheme} />

      <main className="main" id="main-content">
        <div className="page">
          <Overview
            dreamsnaps={dreamsnaps}
            error={error}
            invalidCount={invalidCount}
            loading={loading}
            metric={metric}
            metrics={metrics}
            onMetricChange={setMetric}
            onOpen={dialog.open}
          />
          <ChallengeLog dreamsnaps={dreamsnaps} loading={loading} onOpen={dialog.open} />
          <Library dreamsnaps={dreamsnaps} loading={loading} onOpen={dialog.open} />
          <Leaderboard
            dreamsnaps={dreamsnaps}
            loading={loading}
            metric={metric}
            onMetricChange={setMetric}
            onOpen={dialog.open}
            tabs={METRIC_TABS}
          />

          <footer className="foot">
            <p>DreamSnaps is a personal, static log of weekly challenge results. New snaps are added through Git.</p>
          </footer>
        </div>
      </main>

      <SnapDialog dialogRef={dialog.dialogRef} metrics={metrics} snap={dialog.snap} />
    </div>
  );
}

export default App;
