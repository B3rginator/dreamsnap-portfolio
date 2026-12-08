import { formatNumber, type DreamSnap } from '../data';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parts(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return { year, month: MONTHS[month - 1], day };
}

/** Compact, locale-independent range such as "Nov 18 – 25, 2026". */
export function formatShortRange(start: string, end?: string): string {
  const from = parts(start);
  if (!end || end === start) {
    return `${from.month} ${from.day}, ${from.year}`;
  }

  const to = parts(end);
  if (from.year !== to.year) {
    return `${from.month} ${from.day}, ${from.year} – ${to.month} ${to.day}, ${to.year}`;
  }
  if (from.month !== to.month) {
    return `${from.month} ${from.day} – ${to.month} ${to.day}, ${from.year}`;
  }
  return `${from.month} ${from.day} – ${to.day}, ${from.year}`;
}

export function formatRank(ranking: number): string {
  return ranking > 0 ? `#${formatNumber(ranking)}` : '—';
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function hasRealImage(snap: DreamSnap): boolean {
  return !snap.image.endsWith('/placeholder.svg');
}

export function snapAlt(snap: DreamSnap): string {
  return snap.theme === snap.title ? snap.title : `${snap.title} — ${snap.theme}`;
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}
