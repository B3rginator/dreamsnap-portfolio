import { formatNumber } from '../data';
import type { Metrics } from '../lib/metrics';

type StatsRibbonProps = {
  loading: boolean;
  error: string;
  invalidCount: number;
  metrics: Metrics;
};

export function StatsRibbon({ loading, error, invalidCount, metrics }: StatsRibbonProps) {
  const figures = [
    { label: 'DreamSnaps entered', value: metrics.participatedCount },
    { label: 'Moonstones', value: metrics.totalMoonstones },
    { label: 'Average score', value: metrics.averageScore },
    { label: 'Highest score', value: metrics.highestScore },
  ];

  return (
    <section aria-labelledby="overview-title" className="stats">
      <h2 className="visually-hidden" id="overview-title">
        Overview
      </h2>
      <dl aria-busy={loading} className="stats-grid">
        {figures.map(({ label, value }) => (
          <div className="stat reveal" key={label}>
            <dt className="eyebrow">{label}</dt>
            <dd className="stat-value">{loading || error ? '—' : formatNumber(value)}</dd>
          </div>
        ))}
      </dl>
      {error && (
        <p className="notice notice--error" role="alert">
          <span className="eyebrow eyebrow--accent">Error</span> {error}
        </p>
      )}
      {!error && invalidCount > 0 && (
        <p className="notice" role="status">
          <span className="eyebrow eyebrow--accent">Notice</span> {invalidCount} invalid or duplicate{' '}
          {invalidCount === 1 ? 'entry was' : 'entries were'} skipped. Check dreamsnaps.json.
        </p>
      )}
    </section>
  );
}
