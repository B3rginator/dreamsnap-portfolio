import type { DreamSnap } from '../data';
import { sortDreamSnaps } from '../data';
import { isEntered } from './snaps';

export type MetricKey = 'score' | 'ranking';

export type Metrics = {
  total: number;
  entered: number;
  totalMoonstones: number;
  averageScore: number;
  highestScore: number;
  highestSnap: DreamSnap | null;
  bestRankSnap: DreamSnap | null;
  maxMoonstones: number;
  bestRank: number;
  worstRank: number;
};

/** Same rules as the README: entries = score > 0 or mine; average over ALL entries (zeros included). */
export function computeMetrics(dreamsnaps: DreamSnap[]): Metrics {
  const total = dreamsnaps.length;
  const entered = dreamsnaps.filter(isEntered).length;
  const totalMoonstones = dreamsnaps.reduce((sum, snap) => sum + snap.rewards.moonstones, 0);
  const averageScore =
    total === 0 ? 0 : dreamsnaps.reduce((sum, snap) => sum + snap.score, 0) / total;
  const ranked = dreamsnaps.filter((snap) => snap.ranking > 0);
  const bestRankSnap = ranked.reduce<DreamSnap | null>(
    (best, snap) => (best === null || snap.ranking < best.ranking ? snap : best),
    null,
  );
  const highestScore = dreamsnaps.reduce((highest, snap) => Math.max(highest, snap.score), 0);
  const highestSnap = highestScore > 0 ? sortDreamSnaps(dreamsnaps, 'score')[0] : null;

  return {
    total,
    entered,
    totalMoonstones,
    averageScore,
    highestScore,
    highestSnap,
    bestRankSnap,
    maxMoonstones: dreamsnaps.reduce((max, snap) => Math.max(max, snap.rewards.moonstones), 0),
    bestRank: bestRankSnap?.ranking ?? 0,
    worstRank: ranked.reduce((worst, snap) => Math.max(worst, snap.ranking), 0),
  };
}

/** Chronological snaps that have a value for the metric (the points of the history chart). */
export function metricSeries(dreamsnaps: DreamSnap[], metric: MetricKey): DreamSnap[] {
  return dreamsnaps
    .filter((snap) => snap[metric] > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
}

export type YearRow = {
  year: string;
  challenges: number;
  entered: number;
  best: number;
  moonstones: number;
};

export function yearRecap(dreamsnaps: DreamSnap[]): YearRow[] {
  const years = new Map<string, YearRow>();

  for (const snap of dreamsnaps) {
    const year = snap.date.slice(0, 4);
    const row = years.get(year) ?? { year, challenges: 0, entered: 0, best: 0, moonstones: 0 };
    row.challenges += 1;
    row.entered += isEntered(snap) ? 1 : 0;
    row.best = Math.max(row.best, snap.score);
    row.moonstones += snap.rewards.moonstones;
    years.set(year, row);
  }

  return [...years.values()].sort((a, b) => a.year.localeCompare(b.year));
}

/* ---------- Challenge log (heat-grid) ---------- */

export type ScoreTier = 'none' | 'zero' | 't1' | 't2' | 't3' | 't4';

export const TIER_LEGEND: { tier: ScoreTier; label: string }[] = [
  { tier: 'none', label: 'Not entered' },
  { tier: 'zero', label: 'Entered, no score' },
  { tier: 't1', label: 'Under 40' },
  { tier: 't2', label: '40–59' },
  { tier: 't3', label: '60–79' },
  { tier: 't4', label: '80+' },
];

export function scoreTier(snap: DreamSnap): ScoreTier {
  if (!isEntered(snap)) return 'none';
  if (snap.score <= 0) return 'zero';
  if (snap.score < 40) return 't1';
  if (snap.score < 60) return 't2';
  if (snap.score < 80) return 't3';
  return 't4';
}

export type HeatCell = { snap: DreamSnap; col: number; tier: ScoreTier };
export type HeatRow = { year: string; cells: HeatCell[] };

export const HEAT_COLUMNS = 53;

function weekIndex(date: string): number {
  const [year, month, day] = date.split('-').map(Number);
  const dayOfYear = (Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 1)) / 86_400_000;
  return Math.min(HEAT_COLUMNS - 1, Math.floor(dayOfYear / 7));
}

/** One row per year, one cell per weekly challenge, placed by week of the year. */
export function heatRows(dreamsnaps: DreamSnap[]): HeatRow[] {
  const sorted = [...dreamsnaps].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const rows = new Map<string, HeatRow>();

  for (const snap of sorted) {
    const year = snap.date.slice(0, 4);
    const row = rows.get(year) ?? { year, cells: [] };
    const used = new Set(row.cells.map((cell) => cell.col));
    let col = weekIndex(snap.date);

    while (used.has(col) && col < HEAT_COLUMNS - 1) col += 1;
    if (used.has(col)) {
      col = Array.from({ length: HEAT_COLUMNS }, (_, index) => index).find((c) => !used.has(c)) ?? col;
    }

    row.cells.push({ snap, col, tier: scoreTier(snap) });
    rows.set(year, row);
  }

  return [...rows.values()];
}

/* ---------- Bars and scales ---------- */

/** 0–1 position of a rank on a log scale, best rank = 1 (ranks span orders of magnitude). */
export function logRankRatio(rank: number, best: number, worst: number): number {
  if (worst <= best) return 1;
  const ratio = (Math.log(worst) - Math.log(rank)) / (Math.log(worst) - Math.log(best));
  return Math.min(1, Math.max(0, ratio));
}

/** Leaderboard bars: longest = best rank in the list, shortest keeps a visible stub. */
export function listRankRatio(rank: number, best: number, worst: number): number {
  if (worst <= best) return 1;
  return 0.12 + (0.88 * (worst - rank)) / (worst - best);
}

export function scoreCeiling(snaps: DreamSnap[]): number {
  return snaps.reduce((max, snap) => Math.max(max, snap.score), 100);
}
