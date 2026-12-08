import type { DreamSnap, DreamSnapSort } from '../data';
import { sortDreamSnaps } from '../data';

export type SortKey = DreamSnapSort | 'title';
export type SortDir = 'asc' | 'desc';
export type SortState = { key: SortKey; dir: SortDir };

/** The natural "best first" direction for each column. */
export const DEFAULT_DIR: Record<SortKey, SortDir> = {
  date: 'desc',
  score: 'desc',
  ranking: 'asc',
  moonstones: 'desc',
  title: 'asc',
};

export const DEFAULT_SORT: SortState = { key: 'date', dir: 'desc' };

export const SORT_LABELS: Record<SortKey, Record<SortDir, string>> = {
  date: { desc: 'Newest first', asc: 'Oldest first' },
  score: { desc: 'Highest score', asc: 'Lowest score' },
  ranking: { asc: 'Best rank', desc: 'Worst rank' },
  moonstones: { desc: 'Most Moonstones', asc: 'Fewest Moonstones' },
  title: { asc: 'Title A–Z', desc: 'Title Z–A' },
};

/** The four original options come first; the reversed variants live under "More". */
export const PRIMARY_SORTS: SortState[] = [
  { key: 'date', dir: 'desc' },
  { key: 'score', dir: 'desc' },
  { key: 'ranking', dir: 'asc' },
  { key: 'moonstones', dir: 'desc' },
];

export const SECONDARY_SORTS: SortState[] = [
  { key: 'date', dir: 'asc' },
  { key: 'score', dir: 'asc' },
  { key: 'ranking', dir: 'desc' },
  { key: 'moonstones', dir: 'asc' },
  { key: 'title', dir: 'asc' },
  { key: 'title', dir: 'desc' },
];

export function sortValue(state: SortState): string {
  return `${state.key}:${state.dir}`;
}

export function parseSortValue(value: string): SortState {
  const [key, dir] = value.split(':') as [SortKey, SortDir];
  return key in DEFAULT_DIR && (dir === 'asc' || dir === 'desc') ? { key, dir } : DEFAULT_SORT;
}

export function sortLabel(state: SortState): string {
  return SORT_LABELS[state.key][state.dir];
}

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

export function sortSnaps(snaps: DreamSnap[], state: SortState): DreamSnap[] {
  if (state.key !== 'title' && state.dir === DEFAULT_DIR[state.key]) {
    return sortDreamSnaps(snaps, state.key);
  }

  const factor = state.dir === 'asc' ? 1 : -1;
  return [...snaps].sort((a, b) => {
    let comparison = 0;

    if (state.key === 'ranking') {
      // Unranked (0) always sinks to the bottom, whichever way the column is sorted.
      if (!a.ranking || !b.ranking) {
        if (a.ranking !== b.ranking) {
          return a.ranking ? -1 : 1;
        }
      } else {
        comparison = (a.ranking - b.ranking) * factor;
      }
    } else if (state.key === 'date') {
      comparison = a.date.localeCompare(b.date) * factor;
    } else if (state.key === 'score') {
      comparison = (a.score - b.score) * factor;
    } else if (state.key === 'moonstones') {
      comparison = (a.rewards.moonstones - b.rewards.moonstones) * factor;
    } else {
      comparison = collator.compare(a.title, b.title) * factor;
    }

    return comparison || b.date.localeCompare(a.date) || a.id - b.id;
  });
}
