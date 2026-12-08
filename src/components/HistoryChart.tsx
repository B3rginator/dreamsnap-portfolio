import { useId, useMemo, useRef } from 'react';
import { formatDateRange, formatNumber, type DreamSnap } from '../data';
import { useElementWidth } from '../hooks/useElementWidth';
import { formatAxisDate, formatRank } from '../lib/format';
import { getHistoryPoints, type HighscoreKey } from '../lib/metrics';
import { starPath } from '../lib/shapes';

const STAR = starPath(7.5);
const BEST_STAR = starPath(11.5);

type HistoryChartProps = {
  dreamsnaps: DreamSnap[];
  metric: HighscoreKey;
};

function formatValue(snap: DreamSnap, metric: HighscoreKey): string {
  return metric === 'ranking' ? formatRank(snap.ranking) : formatNumber(snap.score);
}

/** History as a pencil line with star markers on graph paper, plus a real data table. */
export function HistoryChart({ dreamsnaps, metric }: HistoryChartProps) {
  const uid = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(wrapRef);
  const points = useMemo(() => getHistoryPoints(dreamsnaps, metric), [dreamsnaps, metric]);

  const metricLabel = metric === 'score' ? 'Score' : 'Best rank';
  const title = `${metricLabel} history over time`;
  const hint =
    metric === 'ranking'
      ? 'Lower is better, so the best ranks sit at the top.'
      : 'Higher is better. Scores run from 0 to 100.';

  let chart = null;
  if (points.length > 0) {
    const compact = width < 520;
    const height = Math.round(Math.min(400, Math.max(270, width * 0.46)));

    const values = points.map((snap) => snap[metric]);
    const minimum = Math.min(...values);
    const maximum = Math.max(...values);
    const rankPadding = Math.max(1, (maximum - minimum) * 0.08);
    const domainMinimum = metric === 'score' ? 0 : Math.max(1, minimum - rankPadding);
    const domainMaximum =
      metric === 'score' ? Math.max(100, Math.ceil(maximum / 10) * 10) : maximum + rankPadding;
    const domainRange = Math.max(1, domainMaximum - domainMinimum);

    const tickValues = Array.from({ length: 5 }, (_, index) =>
      metric === 'score'
        ? domainMaximum - (domainRange * index) / 4
        : domainMinimum + (domainRange * index) / 4,
    );
    const tickLabels = tickValues.map((value) => formatNumber(Math.round(value)));
    const labelWidth = Math.max(...tickLabels.map((label) => label.length)) * 7.6;

    // Room for the tick labels, a gap and the rotated axis title
    const margin = {
      top: 46,
      right: compact ? 30 : 34,
      bottom: 62,
      left: Math.ceil(labelWidth + 12 + 32),
    };
    const plotWidth = Math.max(120, width - margin.left - margin.right);
    const plotHeight = height - margin.top - margin.bottom;
    const plotRight = margin.left + plotWidth;
    const plotBottom = margin.top + plotHeight;

    const timestamps = points.map((snap) => new Date(`${snap.date}T00:00:00Z`).getTime());
    const firstTimestamp = timestamps[0];
    const lastTimestamp = timestamps[timestamps.length - 1];
    const timeRange = Math.max(1, lastTimestamp - firstTimestamp);

    const plotted = points.map((snap, index) => {
      const value = snap[metric];
      const x =
        points.length === 1
          ? margin.left + plotWidth / 2
          : margin.left + ((timestamps[index] - firstTimestamp) / timeRange) * plotWidth;
      const y =
        margin.top +
        (metric === 'score'
          ? (domainMaximum - value) / domainRange
          : (value - domainMinimum) / domainRange) *
          plotHeight;
      return { snap, value, x, y };
    });

    const yTicks = tickLabels.map((label, index) => ({
      y: margin.top + (plotHeight * index) / 4,
      label,
    }));
    const ratios = points.length === 1 ? [0.5] : plotWidth < 380 ? [0, 0.5, 1] : [0, 1 / 3, 2 / 3, 1];
    const xTicks = ratios.map((ratio) => ({
      x: margin.left + plotWidth * ratio,
      label: formatAxisDate(firstTimestamp + timeRange * ratio),
    }));

    const best = plotted.reduce((winner, point) =>
      (metric === 'score' ? point.value > winner.value : point.value < winner.value) ? point : winner,
    );
    const calloutAnchor = best.x > plotRight - 90 ? 'end' : best.x < margin.left + 60 ? 'start' : 'middle';
    const bestText = `Best ${formatValue(best.snap, metric)}`;
    const description = [
      `${points.length} DreamSnaps from ${formatDateRange(points[0].date, points[0].endDate)} through ${formatDateRange(points[points.length - 1].date, points[points.length - 1].endDate)}.`,
      metric === 'ranking' ? 'Lower rank values are better.' : 'Scores are shown from 0 to 100.',
      `The best result is ${formatValue(best.snap, metric)} for ${best.snap.title}.`,
      'Each star is one DreamSnap result; the same numbers are in the table below.',
    ].join(' ');

    chart = (
      <svg
        aria-labelledby={`${uid}-title ${uid}-desc`}
        className="chart"
        height={height}
        role="img"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
      >
        <title id={`${uid}-title`}>{title}</title>
        <desc id={`${uid}-desc`}>{description}</desc>
        <defs>
          <pattern height="18" id={`${uid}-squares`} patternUnits="userSpaceOnUse" width="18">
            <path className="chart-squares" d="M18 0H0V18" />
          </pattern>
        </defs>
        <rect fill={`url(#${uid}-squares)`} height={plotHeight} width={plotWidth} x={margin.left} y={margin.top} />
        {yTicks.map((tick, index) => (
          <g key={index}>
            <line className="chart-grid" x1={margin.left} x2={plotRight} y1={tick.y} y2={tick.y} />
            <text className="chart-tick" textAnchor="end" x={margin.left - 12} y={tick.y + 4.5}>
              {tick.label}
            </text>
          </g>
        ))}
        <line className="chart-axis" x1={margin.left} x2={margin.left} y1={margin.top} y2={plotBottom} />
        <line className="chart-axis" x1={margin.left} x2={plotRight} y1={plotBottom} y2={plotBottom} />
        <text
          className="chart-axis-title"
          textAnchor="middle"
          transform={`rotate(-90 16 ${(margin.top + plotBottom) / 2})`}
          x="16"
          y={(margin.top + plotBottom) / 2}
        >
          {metricLabel}
        </text>
        {xTicks.map((tick) => (
          <g key={tick.label}>
            <line className="chart-axis" x1={tick.x} x2={tick.x} y1={plotBottom} y2={plotBottom + 6} />
            <text className="chart-tick" textAnchor="middle" x={tick.x} y={plotBottom + 24}>
              {tick.label}
            </text>
          </g>
        ))}
        <text className="chart-axis-title" textAnchor="middle" x={margin.left + plotWidth / 2} y={height - 10}>
          Challenge date
        </text>
        {plotted.length > 1 && (
          <>
            <polyline
              className="chart-line is-ghost"
              points={plotted.map((point) => `${point.x + 1},${point.y + 1.4}`).join(' ')}
            />
            <polyline className="chart-line" points={plotted.map((point) => `${point.x},${point.y}`).join(' ')} />
          </>
        )}
        {plotted.map((point) => (
          <path
            className={point === best ? 'chart-star is-best' : 'chart-star'}
            d={point === best ? BEST_STAR : STAR}
            key={point.snap.id}
            transform={`translate(${point.x} ${point.y})`}
          >
            <title>{`${point.snap.title}: ${formatValue(point.snap, metric)} on ${formatDateRange(point.snap.date, point.snap.endDate)}`}</title>
          </path>
        ))}
        <text className="chart-callout" textAnchor={calloutAnchor} x={best.x} y={best.y - 20}>
          {bestText}
        </text>
      </svg>
    );
  }

  return (
    <figure className="graph-card on-paper">
      <figcaption className="graph-caption">
        <span className="graph-title hand">{title}</span>
        <span className="graph-hint">{hint}</span>
      </figcaption>
      <div className="graph-wrap" ref={wrapRef}>
        {chart ?? <p className="graph-empty">No {metric === 'score' ? 'score' : 'rank'} history yet.</p>}
      </div>
      {points.length > 0 && (
        <details className="graph-data">
          <summary>Show the numbers</summary>
          <div aria-label={`${title}: data table`} className="table-scroll" role="region" tabIndex={0}>
            <table>
              <caption className="visually-hidden">{title}</caption>
              <thead>
                <tr>
                  <th scope="col">Challenge</th>
                  <th scope="col">Date</th>
                  <th scope="col">{metricLabel}</th>
                </tr>
              </thead>
              <tbody>
                {points.map((snap) => (
                  <tr key={snap.id}>
                    <th scope="row">{snap.title}</th>
                    <td>{formatDateRange(snap.date, snap.endDate)}</td>
                    <td className="num">{formatValue(snap, metric)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}
