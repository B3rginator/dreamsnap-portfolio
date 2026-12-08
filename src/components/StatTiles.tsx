import type { CSSProperties, ReactNode } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { useElementWidth } from '../hooks/useElementSize';
import type { Metrics } from '../lib/insights';
import { Icon, type IconName } from './Icon';

type Props = {
  metrics: Metrics;
  scoreSeries: DreamSnap[];
  loading: boolean;
};

function RingGauge({ value, max }: { value: number; max: number }) {
  const ratio = Math.min(1, Math.max(0, value / max));

  return (
    <svg
      aria-label={`${formatNumber(value)} out of ${formatNumber(max)}`}
      className="ring"
      role="img"
      viewBox="0 0 120 120"
    >
      <circle className="ring__track" cx="60" cy="60" pathLength="100" r="50" />
      <circle
        className="ring__fill"
        cx="60"
        cy="60"
        pathLength="100"
        r="50"
        strokeDasharray={`${(ratio * 100).toFixed(2)} 100`}
        transform="rotate(-90 60 60)"
      />
      <text className="ring__value" textAnchor="middle" x="60" y="68">
        {formatNumber(value)}
      </text>
      <text className="ring__max" textAnchor="middle" x="60" y="90">
        / {formatNumber(max)}
      </text>
    </svg>
  );
}

/** Score trend as a tiny line; sized from the real width so strokes are never distorted. */
function Sparkline({ snaps }: { snaps: DreamSnap[] }) {
  const [ref, measured] = useElementWidth<HTMLDivElement>();
  const width = measured || 200;
  const height = 48;
  const pad = 4;

  if (snaps.length < 2) {
    return <div className="spark" ref={ref} />;
  }

  const values = snaps.map((snap) => snap.score);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(1, high - low);
  const stamps = snaps.map((snap) => Date.parse(`${snap.date}T00:00:00Z`));
  const first = stamps[0];
  const range = Math.max(1, stamps[stamps.length - 1] - first);
  const points = snaps.map((snap, index) => ({
    x: pad + ((stamps[index] - first) / range) * (width - pad * 2),
    y: pad + (1 - (snap.score - low) / span) * (height - pad * 2),
  }));
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const last = points[points.length - 1];

  return (
    <div className="spark" ref={ref}>
      <svg
        aria-label={`Score trend: ${snaps.length} scored challenges, from ${formatNumber(values[0])} to ${formatNumber(values[values.length - 1])}`}
        height={height}
        role="img"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
      >
        <path className="spark__area" d={`${line} L${last.x.toFixed(1)} ${height} L${points[0].x.toFixed(1)} ${height}Z`} />
        <path className="spark__line" d={line} pathLength="1" />
        <circle className="spark__dot" cx={last.x} cy={last.y} r="3.5" />
      </svg>
    </div>
  );
}

function Skeleton() {
  return <span aria-hidden="true" className="skeleton-bar skeleton-bar--value" />;
}

type TileProps = {
  hue: 'amber' | 'blue' | 'pink' | 'teal';
  label: string;
  icon: IconName;
  area: string;
  order: number;
  ghost?: boolean;
  children: ReactNode;
};

function StatTile({ hue, label, icon, area, order, children, ghost = true }: TileProps) {
  return (
    <div
      className={`tile stat stat--${hue}`}
      style={{ gridArea: area, '--i': order } as CSSProperties}
    >
      <dt className="stat__label">
        <Icon name={icon} />
        {label}
      </dt>
      {children}
      {ghost && <Icon className="stat__ghost" name={icon} />}
    </div>
  );
}

/** The four colour-block stat tiles as one description list (label/value pairs). */
export function StatTiles({ metrics, scoreSeries, loading }: Props) {
  const share = metrics.total ? Math.round((metrics.entered / metrics.total) * 100) : 0;

  return (
    <dl aria-busy={loading} className="stats">
      <StatTile area="high" ghost={false} hue="amber" icon="trophy" label="Highest score" order={1}>
        <dd className="stat__figure">
          {loading ? <Skeleton /> : <RingGauge max={Math.max(100, metrics.highestScore)} value={metrics.highestScore} />}
        </dd>
        {!loading && metrics.highestSnap && (
          <dd className="stat__note">{metrics.highestSnap.title}</dd>
        )}
      </StatTile>

      <StatTile area="avg" hue="blue" icon="bolt" label="Average score" order={2}>
        <dd className="stat__value num">
          {loading ? <Skeleton /> : formatNumber(metrics.averageScore)}
        </dd>
        <dd className="stat__note">
          {loading ? '\u00a0' : `across all ${formatNumber(metrics.total)} challenges`}
        </dd>
        {!loading && (
          <dd className="stat__graphic">
            <Sparkline snaps={scoreSeries} />
          </dd>
        )}
      </StatTile>

      <StatTile area="entries" hue="pink" icon="camera" label="DreamSnaps entered" order={3}>
        <dd className="stat__value num">
          {loading ? <Skeleton /> : formatNumber(metrics.entered)}
        </dd>
        <dd className="stat__graphic">
          <span aria-hidden="true" className="meter">
            <span style={{ inlineSize: `${loading ? 0 : share}%` }} />
          </span>
          <span className="stat__note">
            {loading
              ? '\u00a0'
              : `${formatNumber(metrics.entered)} of ${formatNumber(metrics.total)} challenges tracked`}
          </span>
        </dd>
      </StatTile>

      <StatTile area="moon" hue="teal" icon="gem" label="Moonstones" order={4}>
        <dd className="stat__value num">
          {loading ? <Skeleton /> : formatNumber(metrics.totalMoonstones)}
        </dd>
        <dd className="stat__note">
          {loading
            ? '\u00a0'
            : metrics.maxMoonstones > 0
              ? `Biggest reward: ${formatNumber(metrics.maxMoonstones)}`
              : 'Total earned'}
        </dd>
      </StatTile>
    </dl>
  );
}
