import { useId, useMemo, useRef, useState, type PointerEvent } from 'react';
import { formatDateRange, formatNumber, type DreamSnap } from '../data';
import { useElementWidth } from '../hooks/useLayout';
import { formatShortRange } from '../lib/format';

export type Metric = 'score' | 'ranking';

const MARGIN = { top: 30, right: 46, bottom: 36, left: 54 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const timeOf = (date: string) => new Date(`${date}T00:00:00Z`).getTime();
const monthYear = (time: number) => {
  const date = new Date(time);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};
const axisMonth = (time: number) => {
  const date = new Date(time);
  return `${MONTHS[date.getUTCMonth()]} ’${String(date.getUTCFullYear()).slice(2)}`;
};
const formatValue = (metric: Metric, value: number) =>
  metric === 'ranking' ? `#${formatNumber(value)}` : formatNumber(value);
const tickLabel = (metric: Metric, value: number) => formatValue(metric, value);

function buildXTicks(first: number, last: number, maxTicks: number) {
  const start = new Date(first);
  const end = new Date(last);
  const months =
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth();
  const ticks: { time: number; label: string }[] = [];

  if (months >= 18) {
    const years = end.getUTCFullYear() - start.getUTCFullYear();
    const yearStep = Math.max(1, Math.ceil(years / maxTicks));
    for (let year = start.getUTCFullYear() + 1; year <= end.getUTCFullYear(); year += yearStep) {
      ticks.push({ time: Date.UTC(year, 0, 1), label: String(year) });
    }
  } else {
    const step = Math.max(1, Math.ceil(months / maxTicks));
    for (let offset = 1; offset <= months; offset += step) {
      const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + offset, 1));
      ticks.push({
        time: date.getTime(),
        label: `${MONTHS[date.getUTCMonth()]} ’${String(date.getUTCFullYear()).slice(2)}`,
      });
    }
  }

  return ticks.filter((tick) => tick.time > first && tick.time <= last);
}

/** Powers of ten inside the domain; a 1-2-5 series when the range is too narrow for at least three. */
function logTicks(min: number, max: number): number[] {
  const ticks: number[] = [];
  for (const multipliers of [[1], [1, 2, 5]]) {
    ticks.length = 0;
    for (let power = Math.floor(Math.log10(min)); power <= Math.ceil(Math.log10(max)); power += 1) {
      for (const multiplier of multipliers) {
        const value = multiplier * 10 ** power;
        if (value >= min && value <= max) {
          ticks.push(value);
        }
      }
    }
    if (ticks.length >= 3) {
      break;
    }
  }
  return ticks;
}

function buildModel(snaps: DreamSnap[], metric: Metric, width: number, height: number) {
  if (!snaps.length) {
    return null;
  }

  const values = snaps.map((snap) => snap[metric]);
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  // Scores are linear (0–100). Ranks span orders of magnitude, so they sit on a log scale (better = higher).
  const isLog = metric === 'ranking';
  const domainMin = isLog ? Math.max(1, minimum / 1.25) : 0;
  const domainMax = isLog ? Math.max(domainMin * 10, maximum * 1.25) : Math.max(100, Math.ceil(maximum / 10) * 10);
  const tickValues = isLog
    ? logTicks(domainMin, domainMax)
    : Array.from({ length: 5 }, (_, index) => Math.round(domainMax - (domainMax * index) / 4));
  const labelChars = Math.max(...tickValues.map((value) => tickLabel(metric, value).length));

  const plot = {
    left: Math.max(MARGIN.left, Math.ceil(labelChars * 7.4) + 28),
    right: width - MARGIN.right,
    top: MARGIN.top,
    bottom: height - MARGIN.bottom,
  };
  const plotWidth = plot.right - plot.left;
  const plotHeight = plot.bottom - plot.top;
  const scale = (value: number) => (isLog ? Math.log10(value) : value);
  const range = Math.max(1e-9, scale(domainMax) - scale(domainMin));
  const times = snaps.map((snap) => timeOf(snap.date));
  const first = times[0];
  const last = times[times.length - 1];
  const span = Math.max(1, last - first);

  const xOf = (time: number) =>
    snaps.length === 1 ? plot.left + plotWidth / 2 : plot.left + ((time - first) / span) * plotWidth;
  const yOf = (value: number) =>
    plot.top +
    (isLog
      ? (scale(value) - scale(domainMin)) / range
      : (scale(domainMax) - scale(value)) / range) *
      plotHeight;

  const points = snaps.map((snap, index) => ({
    snap,
    value: snap[metric],
    x: xOf(times[index]),
    y: yOf(snap[metric]),
  }));
  const yTicks = tickValues.map((value) => ({ value, label: tickLabel(metric, value), y: yOf(value) }));
  const xTicks = buildXTicks(first, last, Math.max(1, Math.floor(plotWidth / 100)))
    .map((tick) => ({ ...tick, x: xOf(tick.time) }))
    .filter((tick) => tick.x - plot.left > 56);
  const bestIndex = points.reduce(
    (best, point, index) =>
      (metric === 'score' ? point.value > points[best].value : point.value < points[best].value)
        ? index
        : best,
    0,
  );

  return {
    plot,
    points,
    yTicks,
    xTicks,
    bestIndex,
    startLabel: monthYear(first),
    endLabel: monthYear(last),
    axisStart: axisMonth(first),
  };
}

/** One gold line over hairlines. Rank is inverted so a better (smaller) rank sits higher. */
export function HistoryChart({ dreamsnaps, metric }: { dreamsnaps: DreamSnap[]; metric: Metric }) {
  const id = useId();
  const frameRef = useRef<HTMLDivElement>(null);
  const width = useElementWidth(frameRef, 640);
  const [hovered, setHovered] = useState<number | null>(null);

  const title = metric === 'score' ? 'Score history' : 'Rank history';
  const snaps = useMemo(
    () => dreamsnaps.filter((snap) => snap[metric] > 0).sort((a, b) => a.date.localeCompare(b.date)),
    [dreamsnaps, metric],
  );
  const height = width < 520 ? 270 : 340;
  const model = useMemo(() => buildModel(snaps, metric, width, height), [snaps, metric, width, height]);

  if (!model) {
    return (
      <figure className="chart">
        <figcaption>
          <h3 className="chart-title">{title}</h3>
        </figcaption>
        <p className="chart-empty">No {metric === 'score' ? 'scores' : 'ranks'} recorded yet.</p>
      </figure>
    );
  }

  const { plot, points, yTicks, xTicks, bestIndex, startLabel, endLabel, axisStart } = model;
  const lastIndex = points.length - 1;
  const current = hovered ?? lastIndex;
  const selected = points[current];
  const best = points[bestIndex];
  const linePath = points.map((point, index) => `${index ? 'L' : 'M'}${point.x} ${point.y}`).join(' ');
  const areaPath = `${linePath} L${points[lastIndex].x} ${plot.bottom} L${points[0].x} ${plot.bottom} Z`;
  const labelled = [
    { point: points[lastIndex], text: formatValue(metric, points[lastIndex].value), key: 'last' },
    ...(bestIndex !== lastIndex
      ? [
          {
            point: best,
            text: `${metric === 'score' ? 'Peak' : 'Best'} ${formatValue(metric, best.value)}`,
            key: 'best',
          },
        ]
      : []),
  ];

  const description = [
    `${points.length} ${metric === 'score' ? 'scored' : 'ranked'} DreamSnaps from ${formatDateRange(points[0].snap.date, points[0].snap.endDate)} through ${formatDateRange(points[lastIndex].snap.date, points[lastIndex].snap.endDate)}.`,
    metric === 'ranking'
      ? `Lower rank numbers are better, so the vertical axis is inverted, and it uses a logarithmic scale. Best rank ${formatValue(metric, best.value)}, latest ${formatValue(metric, points[lastIndex].value)}.`
      : `Scores run from 0 to ${formatNumber(yTicks[0].value)}. Highest ${formatValue(metric, best.value)}, latest ${formatValue(metric, points[lastIndex].value)}.`,
    'Each point is one DreamSnap; the data table below lists every value.',
  ].join(' ');

  function onPointerMove(event: PointerEvent<SVGRectElement>) {
    const bounds = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (!bounds) {
      return;
    }
    const x = event.clientX - bounds.left;
    let nearest = 0;
    for (let index = 1; index < points.length; index += 1) {
      if (Math.abs(points[index].x - x) < Math.abs(points[nearest].x - x)) {
        nearest = index;
      }
    }
    setHovered(nearest);
  }

  return (
    <figure className="chart">
      <figcaption>
        <h3 className="chart-title">{title}</h3>
        <p className="chart-summary eyebrow">
          {points.length} {metric === 'score' ? 'results' : 'ranked entries'} · {startLabel} –{' '}
          {endLabel}
          {metric === 'ranking' && ' · higher is better · log scale'}
        </p>
      </figcaption>

      <p aria-hidden="true" className="chart-readout">
        <span className="eyebrow eyebrow--accent">{hovered === null ? 'Latest' : 'Selected'}</span>
        <strong>{formatValue(metric, selected.value)}</strong>
        <span>{selected.snap.title}</span>
        <span className="eyebrow">{formatShortRange(selected.snap.date, selected.snap.endDate)}</span>
      </p>

      <div className="chart-frame" ref={frameRef}>
        <svg
          aria-describedby={`${id}-desc`}
          aria-labelledby={`${id}-title`}
          className="chart-svg"
          height={height}
          role="img"
          viewBox={`0 0 ${width} ${height}`}
          width={width}
        >
          <title id={`${id}-title`}>{title}</title>
          <desc id={`${id}-desc`}>{description}</desc>
          <defs>
            <linearGradient id={`${id}-fade`} x1="0" x2="0" y1="0" y2="1">
              <stop className="chart-fade-top" offset="0" />
              <stop className="chart-fade-bottom" offset="1" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => (
            <g key={tick.y}>
              <line className="chart-grid" x1={plot.left} x2={plot.right} y1={tick.y} y2={tick.y} />
              <text className="chart-tick" textAnchor="end" x={plot.left - 12} y={tick.y + 4}>
                {tick.label}
              </text>
            </g>
          ))}
          {xTicks.map((tick) => (
            <g key={tick.time}>
              <line className="chart-grid chart-grid--v" x1={tick.x} x2={tick.x} y1={plot.top} y2={plot.bottom} />
              <text className="chart-tick" textAnchor="middle" x={tick.x} y={plot.bottom + 22}>
                {tick.label}
              </text>
            </g>
          ))}
          <text className="chart-tick" textAnchor="start" x={plot.left} y={plot.bottom + 22}>
            {axisStart}
          </text>

          <path className="chart-area" d={areaPath} fill={`url(#${id}-fade)`} />
          {points.length > 1 && <path className="chart-line" d={linePath} pathLength={1} />}
          {points.map((point, index) => (
            <circle
              className="chart-dot"
              cx={point.x}
              cy={point.y}
              data-current={index === current || undefined}
              key={point.snap.id}
              r={index === current ? 5 : 2.6}
            >
              <title>{`${point.snap.title}: ${formatValue(metric, point.value)}, ${formatDateRange(point.snap.date, point.snap.endDate)}`}</title>
            </circle>
          ))}
          {hovered !== null && (
            <line className="chart-cursor" x1={selected.x} x2={selected.x} y1={plot.top} y2={plot.bottom} />
          )}
          {labelled.map(({ point, text, key }) => {
            const isLast = key === 'last';
            const nearEdge = point.x > width - 90;
            return (
              <text
                className="chart-label"
                key={key}
                textAnchor={isLast ? 'start' : nearEdge ? 'end' : 'middle'}
                x={isLast ? point.x + 10 : nearEdge ? point.x + 2 : point.x}
                y={isLast ? point.y + 4 : point.y - 16 > plot.top ? point.y - 14 : point.y + 24}
              >
                {text}
              </text>
            );
          })}
          <rect
            className="chart-hit"
            height={plot.bottom - plot.top}
            onPointerDown={onPointerMove}
            onPointerLeave={() => setHovered(null)}
            onPointerMove={onPointerMove}
            width={plot.right - plot.left}
            x={plot.left}
            y={plot.top}
          />
        </svg>
      </div>

      <details className="chart-data">
        <summary>View data table</summary>
        <div aria-label={`${title} data`} className="chart-table-scroll" role="region" tabIndex={0}>
          <table>
            <caption className="visually-hidden">{title}</caption>
            <thead>
              <tr>
                <th scope="col">Challenge</th>
                <th scope="col">Date</th>
                <th scope="col">{metric === 'score' ? 'Score' : 'Rank'}</th>
              </tr>
            </thead>
            <tbody>
              {points.map(({ snap, value }) => (
                <tr key={snap.id}>
                  <th scope="row">{snap.title}</th>
                  <td>{formatDateRange(snap.date, snap.endDate)}</td>
                  <td>{formatValue(metric, value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
