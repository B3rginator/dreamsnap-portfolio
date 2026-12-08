import { formatNumber, type DreamSnap } from '../data';

export type Hue = 'blue' | 'violet' | 'teal' | 'pink' | 'amber';

export const HUES: readonly Hue[] = ['blue', 'violet', 'teal', 'pink', 'amber'];

const SHORT_DATE = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const MONTH_YEAR = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function utcNoon(value: string): Date {
  return new Date(`${value}T12:00:00Z`);
}

export function formatShortDate(value: string): string {
  return SHORT_DATE.format(utcNoon(value));
}

export function formatMonthYear(value: string): string {
  return MONTH_YEAR.format(utcNoon(value));
}

/** "Nov ’25": compact start label for chart axes. */
export function formatMonthYearShort(value: string): string {
  const month = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(utcNoon(value));
  return `${month} ’${value.slice(2, 4)}`;
}

export function formatShortRange(start: string, end?: string): string {
  return end && end !== start ? `${formatShortDate(start)} – ${formatShortDate(end)}` : formatShortDate(start);
}

/** The shared Danish-text placeholder is never rendered; a designed plate stands in for it. */
export function hasRealImage(snap: DreamSnap): boolean {
  return !snap.image.endsWith('/placeholder.svg');
}

/** "My entries": the same rule the README metrics use. */
export function isEntered(snap: DreamSnap): boolean {
  return snap.score > 0 || Boolean(snap.isMine);
}

export function plateHue(snap: DreamSnap): Hue {
  return HUES[snap.id % HUES.length];
}

export function snapAlt(snap: DreamSnap): string {
  return snap.theme === snap.title ? snap.title : `${snap.title} — ${snap.theme}`;
}

export function titleInitial(title: string): string {
  const match = title.match(/[\p{L}\p{N}]/u);
  return (match ? match[0] : '★').toUpperCase();
}

export function formatRank(ranking: number): string {
  return ranking > 0 ? `#${formatNumber(ranking)}` : '—';
}

export function statSummary(snap: DreamSnap): string {
  const rank = snap.ranking > 0 ? `rank ${formatRank(snap.ranking)}` : 'unranked';
  return `score ${formatNumber(snap.score)}, ${rank}, ${formatNumber(snap.rewards.moonstones)} Moonstones`;
}
