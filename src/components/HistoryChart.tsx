import { useId, useMemo, useState, type CSSProperties, type PointerEvent } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { useElementWidth } from '../hooks/useElementSize';
import { metricSeries, type MetricKey } from '../lib/insights';
import { formatMonthYear, formatMonthYearShort, formatRank, formatShortDate, formatShortRange } from '../lib/snaps';
import { Icon } from './Icon';

const MARGIN = { top: 20, right: 16, bottom: 28, left: 48 };

type Props = {
  dreamsnaps: DreamSnap[];
  metric: MetricKey;
  onOpen: (snap: DreamSnap) => void;
};

function valueText(metric: MetricKey, snap: DreamSnap): string {
  return metric === 'score' ? formatNumber(snap.score) : formatRank(snap.ranking);
}

function rankTick(value: number): string {
  if (value >= 1_000_000) return `#${value / 1_000_000}M`;
  if (value >= 1_000) return `#${value / 1_000}K`;
  return `#${value}`;
}

function trendSentence(metric: MetricKey, series: DreamSnap[]): string {
  const first = series[0];
  const last = series[series.length - 1];
  const noun = metric === 'score' ? 'scored' : 'ranked';

  if (series.length === 1) {
    return `1 ${noun} challenge: ${valueText(metric, first)} (${formatMonthYear(first.date)}).`;
  }

  const from = first[metric];
  const to = last[metric];
  let verb: string;
  if (to === from) {
    verb = 'held steady at';
  } else if (metric === 'score') {
    verb = to > from ? 'rose from' : 'fell from';
  } else {
    verb = to < from ? 'improved from' : 'slipped from';
  }

  const best = series.reduce((top, snap) =>
    metric === 'score' ? (snap.score > top.score ? snap : top) : snap.ranking < top.ranking ? snap : top,
  );
  const journey =
    to === from
      ? `${verb} ${valueText(metric, first)}`
      : `${verb} ${valueText(metric, first)} (${formatMonthYear(first.date)}) to ${valueText(metric, last)} (${formatMonthYear(last.date)})`;

  return `${series.length} ${noun} challenges. ${metric === 'score' ? 'Score' : 'Rank'} ${journey}. Best: ${valueText(metric, best)}.`;
}

/**
 * Line + area chart drawn at its real pixel width. The SVG is the picture (role="img"),
 * a native range input is the keyboard/AT control that walks the points,
 * and a hidden table carries every value.
 */
export function HistoryChart({ dreamsnaps, metric, onOpen }: Props) {
  const uid = useId();
  const [wrapRef, measured] = useElementWidth<HTMLDivElement>();
  const [picked, setPicked] = useState<number | null>(null);
  const series = useMemo(() => metricSeries(dreamsnaps, metric), [dreamsnaps, metric]);
  const label = metric === 'score' ? 'Score' : 'Rank';
  const title = `${label} history over time`;

  if (!series.length) {
    return (
      <div className="chart" ref={wrapRef}>
        <p className="chart__empty">No {metric === 'score' ? 'score' : 'rank'} history yet.</p>
      </div>
    );
  }

  const width = Math.max(240, measured || 640);
  const height = width < 520 ? 212 : 252;
  const plotWidth = width - MARGIN.left - MARGIN.right;
  const plotHeight = height - MARGIN.top - MARGIN.bottom;
  const baseY = MARGIN.top + plotHeight;
  const values = series.map((snap) => snap[metric]);
  const stamps = series.map((snap) => Date.parse(`${snap.date}T00:00:00Z`));
  const t0 = stamps[0];
  const t1 = stamps[stamps.length - 1];
  const span = Math.max(1, t1 - t0);

  let yOf: (value: number) => number;
  const ticks: { value: number; label: string }[] = [];

  if (metric === 'score') {
    const ceiling = Math.max(100, Math.ceil(Math.max(...values) / 10) * 10);
    yOf = (value) => MARGIN.top + (1 - value / ceiling) * plotHeight;
    for (let step = 0; step <= 4; step += 1) {
      ticks.push({ value: (ceiling * step) / 4, label: formatNumber((ceiling * step) / 4) });
    }
  } else {
    const low = 10 ** Math.floor(Math.log10(Math.min(...values)));
    let high = 10 ** Math.ceil(Math.log10(Math.max(...values)));
    if (high <= low) high = low * 10;
    const decades = Math.log10(high) - Math.log10(low);
    yOf = (value) => MARGIN.top + ((Math.log10(value) - Math.log10(low)) / decades) * plotHeight;
    for (let tick = low; tick <= high; tick *= 10) {
      ticks.push({ value: tick, label: rankTick(tick) });
    }
  }

  const points = series.map((snap, index) => ({
    snap,
    x: MARGIN.left + (series.length === 1 ? plotWidth / 2 : ((stamps[index] - t0) / span) * plotWidth),
    y: yOf(snap[metric]),
  }));

  const bestIndex = points.reduce(
    (best, point, index) =>
      (
        metric === 'score'
          ? point.snap.score > points[best].snap.score
          : point.snap.ranking < points[best].snap.ranking
      )
        ? index
        : best,
    0,
  );
  const activeIndex = picked !== null && picked < points.length ? picked : points.length - 1;
  const active = points[activeIndex];
  const best = points[bestIndex];
  const line = points
    .map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(' ');
  const area = `${line} L${points[points.length - 1].x.toFixed(1)} ${baseY} L${points[0].x.toFixed(1)} ${baseY}Z`;

  const xTicks: { x: number; label: string; anchor: 'start' | 'middle'; showLabel: boolean }[] = [
    { x: MARGIN.left, label: formatMonthYearShort(series[0].date), anchor: 'start', showLabel: true },
  ];
  const startYear = new Date(t0).getUTCFullYear();
  const endYear = new Date(t1).getUTCFullYear();
  for (let year = startYear + 1; year <= endYear; year += 1) {
    const x = MARGIN.left + ((Date.UTC(year, 0, 1) - t0) / span) * plotWidth;
    // Keep the tick, drop the label when it would sit on top of the start label.
    xTicks.push({ x, label: String(year), anchor: 'middle', showLabel: x - MARGIN.left > 66 });
  }

  const bestOnLeft = best.x > MARGIN.left + 96;
  const description = [
    `${series.length} DreamSnaps from ${formatShortRange(series[0].date, series[0].endDate)} through ${formatShortRange(series[series.length - 1].date, series[series.length - 1].endDate)}.`,
    metric === 'score'
      ? 'Scores are plotted from 0 upwards.'
      : 'Rank numbers are on a logarithmic axis; lower numbers are better and sit higher.',
    'Each point is one DreamSnap result; every value is also listed in the data table.',
  ].join(' ');
  const activeSummary = `${active.snap.title}, ${formatShortDate(active.snap.date)}, ${label.toLowerCase()} ${valueText(metric, active.snap)}`;

  function pick(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = MARGIN.left + event.clientX - rect.left;
    let nearest = 0;
    let distance = Infinity;
    points.forEach((point, index) => {
      const gap = Math.abs(point.x - x);
      if (gap < distance) {
        distance = gap;
        nearest = index;
      }
    });
    setPicked(nearest);
  }

  return (
    <figure className={`chart chart--${metric}`}>
      <p className="chart__summary">{trendSentence(metric, series)}</p>

      <div className="chart__stage" ref={wrapRef}>
        <svg
          aria-describedby={`${uid}-d`}
          aria-labelledby={`${uid}-t`}
          className="chart__svg"
          height={height}
          role="img"
          viewBox={`0 0 ${width} ${height}`}
          width={width}
        >
          <title id={`${uid}-t`}>{title}</title>
          <desc id={`${uid}-d`}>{description}</desc>

          <text className="chart__axis-title" x={MARGIN.left} y="11">
            {metric === 'score' ? 'Score' : 'Rank · log scale · higher is better'}
          </text>
          {ticks.map((tick) => (
            <g key={tick.value}>
              <line
                className="chart__grid"
                x1={MARGIN.left}
                x2={width - MARGIN.right}
                y1={yOf(tick.value)}
                y2={yOf(tick.value)}
              />
              <text className="chart__tick" textAnchor="end" x={MARGIN.left - 10} y={yOf(tick.value) + 4}>
                {tick.label}
              </text>
            </g>
          ))}
          <line className="chart__axis" x1={MARGIN.left} x2={width - MARGIN.right} y1={baseY} y2={baseY} />
          {xTicks.map((tick) => (
            <g key={tick.label}>
              <line className="chart__axis" x1={tick.x} x2={tick.x} y1={baseY} y2={baseY + 5} />
              {tick.showLabel && (
                <text className="chart__tick" textAnchor={tick.anchor} x={tick.x} y={baseY + 20}>
                  {tick.label}
                </text>
              )}
            </g>
          ))}

          <path className="chart__area" d={area} />
          {points.length > 1 && <path className="chart__line" d={line} pathLength="1" />}
          {points.map((point) => (
            <circle className="chart__pt" cx={point.x} cy={point.y} key={point.snap.id} r="3.5" />
          ))}

          <circle className="chart__best" cx={best.x} cy={best.y} r="6" />
          <text
            className="chart__best-label"
            textAnchor={bestOnLeft ? 'end' : 'start'}
            x={best.x + (bestOnLeft ? -11 : 11)}
            y={best.y + 4}
          >
            Best {valueText(metric, best.snap)}
          </text>

          <g className="chart__cursor">
            <line x1={active.x} x2={active.x} y1={MARGIN.top} y2={baseY} />
            <circle cx={active.x} cy={active.y} r="6.5" />
          </g>
        </svg>

        <div
          aria-hidden="true"
          className="chart__hit"
          onPointerDown={pick}
          onPointerMove={pick}
          style={{ insetInlineStart: MARGIN.left, inlineSize: plotWidth } as CSSProperties}
        />

        <input
          aria-describedby={`${uid}-hint`}
          aria-label={`Browse ${label.toLowerCase()} history, ${points.length} challenges`}
          aria-valuetext={activeSummary}
          className="chart__scrub"
          max={points.length - 1}
          min={0}
          onChange={(event) => setPicked(Number(event.target.value))}
          step={1}
          type="range"
          value={activeIndex}
        />
        <p className="visually-hidden" id={`${uid}-hint`}>
          Use the arrow keys to move between challenges. The selected challenge is shown below the chart.
        </p>
      </div>

      <div className="chart__readout">
        <div className="chart__readout-copy">
          <p className="chart__readout-title">{active.snap.title}</p>
          <p className="mono chart__readout-meta">
            {formatShortRange(active.snap.date, active.snap.endDate)}
          </p>
        </div>
        <p className="chart__readout-value">
          <span className="eyebrow">{label}</span>
          <span className="num">{valueText(metric, active.snap)}</span>
        </p>
        <button className="btn" onClick={() => onOpen(active.snap)} type="button">
          Details
          <Icon name="open" />
          <span className="visually-hidden"> for {active.snap.title}</span>
        </button>
      </div>

      <div className="visually-hidden">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">Challenge</th>
              <th scope="col">Date</th>
              <th scope="col">{label}</th>
            </tr>
          </thead>
          <tbody>
            {series.map((snap) => (
              <tr key={snap.id}>
                <th scope="row">{snap.title}</th>
                <td>{formatShortRange(snap.date, snap.endDate)}</td>
                <td>{valueText(metric, snap)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
