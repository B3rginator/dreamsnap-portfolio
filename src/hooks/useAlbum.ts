import { useCallback, useMemo, useState } from 'react';
import { getTagName, sortDreamSnaps, type DreamSnap, type DreamSnapSort } from '../data';

export const ALBUM_PAGE_SIZE = 12;

export type AlbumFilters = {
  search: string;
  theme: string;
  tag: string;
  sort: DreamSnapSort;
  mineOnly: boolean;
};

const INITIAL_FILTERS: AlbumFilters = {
  search: '',
  theme: '',
  tag: '',
  sort: 'date',
  mineOnly: true,
};

const byName = (a: string, b: string) => a.localeCompare(b, 'en');

/** Gallery state: filters, sort, pagination and the lists derived from them. */
export function useAlbum(dreamsnaps: DreamSnap[]) {
  const [filters, setFilters] = useState<AlbumFilters>(INITIAL_FILTERS);
  const [visibleCount, setVisibleCount] = useState(ALBUM_PAGE_SIZE);

  const update = useCallback((patch: Partial<AlbumFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setVisibleCount(ALBUM_PAGE_SIZE);
  }, []);

  const clearFilters = useCallback(
    () => update({ search: '', theme: '', tag: '', mineOnly: false }),
    [update],
  );

  const showMore = useCallback(() => setVisibleCount((count) => count + ALBUM_PAGE_SIZE), []);

  const themes = useMemo(() => [...new Set(dreamsnaps.map((snap) => snap.theme))].sort(byName), [dreamsnaps]);
  const tags = useMemo(
    () => [...new Set(dreamsnaps.flatMap((snap) => snap.tags.map(getTagName)))].sort(byName),
    [dreamsnaps],
  );

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLocaleLowerCase('en');
    const matching = dreamsnaps.filter((snap) => {
      const matchesQuery =
        !query ||
        [snap.title, snap.theme, ...snap.tags].some((value) =>
          value.toLocaleLowerCase('en').includes(query),
        );
      return (
        matchesQuery &&
        (!filters.mineOnly || snap.score > 0 || snap.isMine) &&
        (!filters.theme || snap.theme === filters.theme) &&
        (!filters.tag || snap.tags.some((tag) => getTagName(tag) === filters.tag))
      );
    });
    return sortDreamSnaps(matching, filters.sort);
  }, [dreamsnaps, filters]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);

  const hasActiveFilter = Boolean(
    filters.search.trim() || filters.theme || filters.tag || filters.mineOnly,
  );

  return {
    filters,
    update,
    clearFilters,
    showMore,
    themes,
    tags,
    filtered,
    visible,
    hasMore: visible.length < filtered.length,
    hasActiveFilter,
  };
}
