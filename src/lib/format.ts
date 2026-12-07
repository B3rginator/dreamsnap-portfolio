import { formatNumber, type DreamSnap } from '../data';

const PLACEHOLDER_IMAGE = '/placeholder.svg';

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const AXIS_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC',
});

function toDate(calendarDate: string): Date {
  return new Date(`${calendarDate}T12:00:00Z`);
}

/** Entries without a real screenshot point at the shared placeholder image. */
export function hasPhoto(snap: DreamSnap): boolean {
  return !snap.image.endsWith(PLACEHOLDER_IMAGE);
}

export function monthKey(calendarDate: string): string {
  return calendarDate.slice(0, 7);
}

export function formatMonth(calendarDate: string): string {
  return MONTH_FORMATTER.format(toDate(calendarDate));
}

/** Compact range such as "Nov 12 – 19, 2026" for tight spaces. */
export function formatShortRange(start: string, end?: string): string {
  if (!end || end === start) {
    return SHORT_DATE_FORMATTER.format(toDate(start));
  }
  return SHORT_DATE_FORMATTER.formatRange(toDate(start), toDate(end));
}

export function formatAxisDate(timestamp: number): string {
  return AXIS_DATE_FORMATTER.format(new Date(timestamp));
}

export function formatRank(ranking: number): string {
  return ranking > 0 ? `#${formatNumber(ranking)}` : '—';
}

/** Title and theme are often identical; only show the theme when it adds something. */
export function showsTheme(snap: DreamSnap): boolean {
  return snap.theme !== snap.title;
}

export function getSnapAlt(snap: DreamSnap): string {
  return showsTheme(snap) ? `${snap.title} — ${snap.theme}` : snap.title;
}
