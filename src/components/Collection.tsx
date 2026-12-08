import { useId, useMemo, useRef, useState } from 'react';
import { getTagName, sortDreamSnaps, type DreamSnap, type DreamSnapSort } from '../data';
import { useDebounced } from '../hooks/useDebounced';
import { useMosaicColumns } from '../hooks/useLayout';
import { pluralize } from '../lib/format';
import { planMosaic } from '../lib/mosaic';
import { IndexBar, SORT_OPTIONS } from './IndexBar';
import { Mosaic, MosaicSkeleton } from './Mosaic';

const PAGE_SIZE = 12;

type CollectionProps = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  onOpen: (snap: DreamSnap, items: DreamSnap[]) => void;
};

function EmptyState({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return (
    <div className="empty">
      <p className="empty-title">{filtered ? 'No frames match.' : 'Nothing on the wall yet.'}</p>
      <p className="empty-copy">
        {filtered
          ? 'Try another search, or clear the filters.'
          : 'DreamSnaps added to the repository will appear here.'}
      </p>
      {filtered && (
        <button className="ulink" onClick={onClear} type="button">
          Clear filters
        </button>
      )}
    </div>
  );
}

export function Collection({ dreamsnaps, loading, onOpen }: CollectionProps) {
  const mosaicId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const columns = useMosaicColumns(wrapRef);

  const [search, setSearch] = useState('');
  const [themeFilter, setThemeFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [sort, setSort] = useState<DreamSnapSort>('date');
  const [mineOnly, setMineOnly] = useState(true);

  const themes = useMemo(
    () => [...new Set(dreamsnaps.map((snap) => snap.theme))].sort((a, b) => a.localeCompare(b, 'en')),
    [dreamsnaps],
  );
  const tags = useMemo(
    () =>
      [...new Set(dreamsnaps.flatMap((snap) => snap.tags.map(getTagName)))].sort((a, b) =>
        a.localeCompare(b, 'en'),
      ),
    [dreamsnaps],
  );
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('en');
    const matches = dreamsnaps.filter((snap) => {
      const matchesQuery =
        !query ||
        [snap.title, snap.theme, ...snap.tags].some((value) =>
          value.toLocaleLowerCase('en').includes(query),
        );
      return (
        matchesQuery &&
        (!mineOnly || snap.score > 0 || snap.isMine) &&
        (!themeFilter || snap.theme === themeFilter) &&
        (!tagFilter || snap.tags.some((tag) => getTagName(tag) === tagFilter))
      );
    });
    return sortDreamSnaps(matches, sort);
  }, [dreamsnaps, mineOnly, search, sort, tagFilter, themeFilter]);

  // Pagination resets whenever any filter changes: the count is keyed to the filters instead of reset in an effect.
  const filterKey = [search, themeFilter, tagFilter, sort, mineOnly].join('\u0000');
  const [page, setPage] = useState({ key: filterKey, count: PAGE_SIZE });
  const visibleCount = page.key === filterKey ? page.count : PAGE_SIZE;
  const visible = filtered.slice(0, visibleCount);
  const features = useMemo(
    () => planMosaic(filtered.length, columns, PAGE_SIZE),
    [filtered.length, columns],
  );

  const hasActiveFilter = Boolean(search.trim() || themeFilter || tagFilter || mineOnly);
  const sortName = SORT_OPTIONS.find((option) => option.value === sort)?.name ?? '';
  const remaining = filtered.length - visible.length;

  function clearFilters() {
    setSearch('');
    setThemeFilter('');
    setTagFilter('');
    setMineOnly(false);
  }

  const summary = [
    mineOnly && 'My entries only',
    themeFilter && `Theme: ${themeFilter}`,
    tagFilter && `Tag: ${tagFilter}`,
    search.trim() && `“${search.trim()}”`,
    sortName,
  ].filter(Boolean);

  const announcement = loading
    ? ''
    : filtered.length === 0
      ? 'No frames match.'
      : `Showing ${visible.length} of ${pluralize(filtered.length, 'frame')}, ${sortName.toLowerCase()}.`;
  const announced = useDebounced(announcement, 400);

  return (
    <section aria-busy={loading} aria-labelledby="collection-title" className="collection" id="collection">
      <div className="section-head reveal">
        <h2 className="section-title" id="collection-title">
          The <span className="italic">Collection</span>
        </h2>
        <p className="section-count eyebrow">{loading ? '—' : pluralize(filtered.length, 'frame')}</p>
      </div>

      <IndexBar
        hasActiveFilter={hasActiveFilter}
        mineOnly={mineOnly}
        onClear={clearFilters}
        onMineOnly={setMineOnly}
        onSearch={setSearch}
        onSort={setSort}
        onTag={setTagFilter}
        onTheme={setThemeFilter}
        search={search}
        sort={sort}
        tagFilter={tagFilter}
        tags={tags}
        themeFilter={themeFilter}
        themes={themes}
      />
      <p className="filter-summary eyebrow">{summary.join(' · ')}</p>

      <div className="mosaic-wrap" ref={wrapRef}>
        {loading ? (
          <MosaicSkeleton columns={columns} />
        ) : filtered.length ? (
          <>
            <Mosaic
              columns={columns}
              features={features}
              id={mosaicId}
              items={visible}
              onOpen={(snap) => onOpen(snap, filtered)}
            />
            {remaining > 0 && (
              <div className="load-more">
                <button
                  aria-controls={mosaicId}
                  className="ulink"
                  onClick={() => setPage({ key: filterKey, count: visibleCount + PAGE_SIZE })}
                  type="button"
                >
                  Load {Math.min(PAGE_SIZE, remaining)} more {Math.min(PAGE_SIZE, remaining) === 1 ? 'frame' : 'frames'}
                </button>
                <p className="eyebrow">
                  Showing {visible.length} of {filtered.length}
                </p>
              </div>
            )}
          </>
        ) : (
          <EmptyState filtered={dreamsnaps.length > 0} onClear={clearFilters} />
        )}
      </div>

      <p className="visually-hidden" role="status">
        {announced}
      </p>
    </section>
  );
}
