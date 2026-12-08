import { useId, useMemo, type CSSProperties } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { metricSeries, yearRecap, type Metrics, type MetricKey } from '../lib/insights';
import { formatMonthYear } from '../lib/snaps';
import { BestRankTile } from './BestRankTile';
import { HistoryChart } from './HistoryChart';
import { Icon } from './Icon';
import { StatTiles } from './StatTiles';
import { SegmentedTabs, type TabOption } from './Tabs';
import { YearRecap } from './YearRecap';

export const METRIC_TABS: TabOption<MetricKey>[] = [
  { value: 'score', label: 'Highest score' },
  { value: 'ranking', label: 'Best rank' },
];

const CHART_TABS: TabOption<MetricKey>[] = [
  { value: 'score', label: 'Score' },
  { value: 'ranking', label: 'Rank' },
];

type Props = {
  dreamsnaps: DreamSnap[];
  metrics: Metrics;
  loading: boolean;
  error: string;
  invalidCount: number;
  metric: MetricKey;
  onMetricChange: (metric: MetricKey) => void;
  onOpen: (snap: DreamSnap) => void;
};

export function Overview({
  dreamsnaps,
  metrics,
  loading,
  error,
  invalidCount,
  metric,
  onMetricChange,
  onOpen,
}: Props) {
  const tabsId = useId();
  const scoreSeries = useMemo(() => metricSeries(dreamsnaps, 'score'), [dreamsnaps]);
  const recap = useMemo(() => yearRecap(dreamsnaps), [dreamsnaps]);

  const dates = dreamsnaps.map((snap) => snap.date).sort();
  const status = loading
    ? 'Loading your DreamSnaps…'
    : dates.length
      ? `${formatNumber(metrics.total)} weekly challenges · ${formatMonthYear(dates[0])} – ${formatMonthYear(dates[dates.length - 1])}`
      : 'No challenges loaded';

  return (
    <section aria-labelledby="page-title" className="overview" id="overview">
      <div className="hero">
        <div>
          <p className="eyebrow hero__eyebrow">Player profile</p>
          <h1 className="hero__title" id="page-title" tabIndex={-1}>
            My DreamSnaps
          </h1>
        </div>
        <p className="hero__status" role="status">
          {status}
        </p>
      </div>

      {error && (
        <p className="notice notice--error" role="alert">
          <Icon name="alert" />
          <span>{error}</span>
        </p>
      )}
      {!error && invalidCount > 0 && (
        <p className="notice" role="status">
          <Icon name="info" />
          <span>
            {invalidCount} invalid or duplicate {invalidCount === 1 ? 'entry was' : 'entries were'}{' '}
            skipped. Check dreamsnaps.json.
          </span>
        </p>
      )}

      <div aria-busy={loading} className="bento">
        <BestRankTile loading={loading} onOpen={onOpen} snap={metrics.bestRankSnap} />
        <StatTiles loading={loading} metrics={metrics} scoreSeries={scoreSeries} />

        <article
          aria-labelledby={`${tabsId}-title`}
          className="tile tile--chart tile--static hud"
          data-metric={metric}
          style={{ '--i': 5 } as CSSProperties}
        >
          <header className="tile__head">
            <h2 className="tile__title" id={`${tabsId}-title`}>
              <Icon name={metric === 'score' ? 'bolt' : 'medal'} />
              {metric === 'score' ? 'Score history' : 'Rank history'}
            </h2>
            <SegmentedTabs
              id={`${tabsId}-tab`}
              label="Metric"
              onChange={onMetricChange}
              options={CHART_TABS}
              value={metric}
            />
          </header>
          <div aria-labelledby={`${tabsId}-tab-${metric}`} role="tabpanel">
            {loading ? (
              <div aria-hidden="true" className="chart-skeleton skeleton-bar" />
            ) : (
              <HistoryChart dreamsnaps={dreamsnaps} key={metric} metric={metric} onOpen={onOpen} />
            )}
          </div>
        </article>

        <article
          aria-labelledby={`${tabsId}-recap`}
          className="tile tile--recap tile--static"
          style={{ '--i': 6 } as CSSProperties}
        >
          <header className="tile__head">
            <h2 className="tile__title" id={`${tabsId}-recap`}>
              <Icon name="trophy" />
              Year by year
            </h2>
          </header>
          {loading ? <div aria-hidden="true" className="recap-skeleton skeleton-bar" /> : <YearRecap rows={recap} />}
        </article>
      </div>
    </section>
  );
}
