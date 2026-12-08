import { useEffect, useId, useMemo, useRef } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { useAlbum } from '../hooks/useAlbum';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { formatMonth, monthKey } from '../lib/format';
import { AlbumToolbar } from './AlbumToolbar';
import { Squiggle } from './Doodles';
import { EmptyState } from './EmptyState';
import { Icon } from './Icon';
import { SnapPolaroid, SnapPolaroidSkeletons } from './SnapPolaroid';

type AlbumProps = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  loadError: string;
  onOpen: (snap: DreamSnap) => void;
};

type MonthGroup = { key: string; label: string; snaps: DreamSnap[]; start: number };

function groupByMonth(snaps: DreamSnap[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  snaps.forEach((snap, index) => {
    const key = monthKey(snap.date);
    const last = groups[groups.length - 1];
    if (last?.key === key) {
      last.snaps.push(snap);
    } else {
      groups.push({ key, label: formatMonth(snap.date), snaps: [snap], start: index });
    }
  });
  return groups;
}

/** The gallery: a filter card, month "pages" of polaroids and a Turn-the-page button. */
export function Album({ dreamsnaps, loading, loadError, onOpen }: AlbumProps) {
  const album = useAlbum(dreamsnaps);
  const { filters, filtered, visible, hasMore } = album;
  const headingPrefix = useId();
  const pendingFocus = useRef<number | null>(null);

  const groups = useMemo(
    () =>
      filters.sort === 'date'
        ? groupByMonth(visible)
        : [{ key: 'all', label: '', snaps: visible, start: 0 }],
    [filters.sort, visible],
  );

  // After "Turn the page", move focus to the first new polaroid so it is not lost when the button leaves.
  useEffect(() => {
    if (pendingFocus.current === null) {
      return;
    }
    const target = filtered[pendingFocus.current];
    pendingFocus.current = null;
    if (target) {
      document
        .querySelector<HTMLElement>(`#album-results [data-snap-id="${target.id}"]`)
        ?.focus();
    }
  }, [filtered, visible.length]);

  const count = filtered.length;
  const ready = !loading && !loadError;
  const countText = ready ? `${formatNumber(count)} ${count === 1 ? 'snap' : 'snaps'}` : '';
  const announcedCount = useDebouncedValue(countText);

  return (
    <section aria-labelledby="album-title" className="section album" id="album">
      <div className="page">
        <header className="section-head">
          <h2 className="section-title" id="album-title">
            Album
            <Squiggle />
          </h2>
          <p aria-hidden="true" className="section-note hand">
            {countText}
          </p>
          <p className="visually-hidden" role="status">
            {announcedCount}
          </p>
        </header>

        <AlbumToolbar
          filters={filters}
          hasActiveFilter={album.hasActiveFilter}
          onChange={album.update}
          onClear={album.clearFilters}
          tags={album.tags}
          themes={album.themes}
        />

        <div aria-busy={loading || undefined} className="album-results" id="album-results">
          {loading ? (
            <SnapPolaroidSkeletons />
          ) : count > 0 ? (
            groups.map((group) => {
              const headingId = `${headingPrefix}-${group.key}`;
              return (
                <div className="month-group" key={group.key}>
                  {group.label && (
                    <h3 className="month-heading hand" id={headingId}>
                      {group.label}
                      <Squiggle />
                    </h3>
                  )}
                  <ul
                    aria-label={group.label ? undefined : 'DreamSnaps'}
                    aria-labelledby={group.label ? headingId : undefined}
                    className="snap-grid"
                    role="list"
                  >
                    {group.snaps.map((snap, offset) => (
                      <SnapPolaroid
                        headingLevel={group.label ? 4 : 3}
                        index={group.start + offset}
                        key={snap.id}
                        onOpen={onOpen}
                        snap={snap}
                      />
                    ))}
                  </ul>
                </div>
              );
            })
          ) : (
            !loadError && (
              <EmptyState filtered={dreamsnaps.length > 0} onClear={album.clearFilters} />
            )
          )}
        </div>

        {hasMore && (
          <div className="more">
            <p className="more-note hand">
              Showing {formatNumber(visible.length)} of {formatNumber(count)}
            </p>
            <button
              aria-controls="album-results"
              className="sticker-btn more-btn"
              onClick={() => {
                pendingFocus.current = visible.length;
                album.showMore();
              }}
              type="button"
            >
              Turn the page
              <Icon name="arrow-right" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
