import { useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { formatNumber, getTagName, type DreamSnap } from '../data';
import { useHeightVariable } from '../hooks/useElementSize';
import { isEntered } from '../lib/snaps';
import {
  DEFAULT_DIR,
  DEFAULT_SORT,
  PRIMARY_SORTS,
  SECONDARY_SORTS,
  parseSortValue,
  sortLabel,
  sortSnaps,
  sortValue,
  type SortKey,
  type SortState,
} from '../lib/sorting';
import { EmptyState } from './EmptyState';
import { Icon } from './Icon';
import { SnapTable } from './SnapTable';
import { SnapTile } from './SnapTile';

const PAGE_SIZE = 12;

type View = 'grid' | 'table';
type Chip = { key: string; label: string; remove: () => void };

type Props = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  onOpen: (snap: DreamSnap) => void;
};

export function Library({ dreamsnaps, loading, onOpen }: Props) {
  const uid = useId();
  const barRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useHeightVariable(barRef, '--cmdbar-h', 8);

  const [search, setSearch] = useState('');
  const [themeFilter, setThemeFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [participatedOnly, setParticipatedOnly] = useState(true);
  const [view, setView] = useState<View>('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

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
        (!participatedOnly || isEntered(snap)) &&
        (!themeFilter || snap.theme === themeFilter) &&
        (!tagFilter || snap.tags.some((tag) => getTagName(tag) === tagFilter))
      );
    });
    return sortSnaps(matches, sort);
  }, [dreamsnaps, participatedOnly, search, sort, tagFilter, themeFilter]);

  const shown = filtered.slice(0, visibleCount);
  const listId = `${uid}-list`;

  /** Any change to what is listed starts pagination over. */
  function apply(update: () => void) {
    update();
    setVisibleCount(PAGE_SIZE);
  }

  function sortBy(key: SortKey) {
    apply(() =>
      setSort((current) =>
        current.key === key
          ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
          : { key, dir: DEFAULT_DIR[key] },
      ),
    );
  }

  const query = search.trim();
  const hasActiveFilter = Boolean(query || themeFilter || tagFilter || participatedOnly);

  const chips: Chip[] = [
    query && { key: 'search', label: `Search: “${query}”`, remove: () => setSearch('') },
    themeFilter && { key: 'theme', label: `Theme: ${themeFilter}`, remove: () => setThemeFilter('') },
    tagFilter && { key: 'tag', label: `Tag: ${tagFilter}`, remove: () => setTagFilter('') },
    participatedOnly && {
      key: 'mine',
      label: 'My entries only',
      remove: () => setParticipatedOnly(false),
    },
  ].filter((chip): chip is Chip => Boolean(chip));

  function removeChip(chip: Chip) {
    apply(chip.remove);
    // The chip disappears with its button; hand focus to a sensible neighbour.
    requestAnimationFrame(() => {
      (chipsRef.current?.querySelector<HTMLElement>('button') ?? searchRef.current)?.focus();
    });
  }

  function clearFilters() {
    apply(() => {
      setSearch('');
      setThemeFilter('');
      setTagFilter('');
      setParticipatedOnly(false);
    });
    searchRef.current?.focus();
  }

  const status = loading
    ? 'Loading DreamSnaps…'
    : `Showing ${formatNumber(shown.length)} of ${formatNumber(filtered.length)} ${filtered.length === 1 ? 'DreamSnap' : 'DreamSnaps'} · ${sortLabel(sort)}`;

  return (
    <section aria-labelledby={`${uid}-title`} className="section library" id="library">
      <div className="section__head">
        <h2 className="section__title" id={`${uid}-title`}>
          <Icon name="library" />
          Library
        </h2>
        <p className="section__lede">Every weekly challenge: browse as tiles or sort it as a table.</p>
      </div>

      <div className="cmdbar" ref={barRef}>
        <search aria-label="Search and filter DreamSnaps" className="cmdbar__tools">
          <label className="field cmdbar__search">
            <span className="visually-hidden">Search by title, theme, or tag</span>
            <Icon name="search" />
            <input
              onChange={(event) => apply(() => setSearch(event.target.value))}
              placeholder="Search titles, tags…"
              ref={searchRef}
              type="search"
              value={search}
            />
          </label>

          <label className="field">
            <span className="visually-hidden">Filter by theme</span>
            <select
              onChange={(event) => apply(() => setThemeFilter(event.target.value))}
              value={themeFilter}
            >
              <option value="">All themes</option>
              {themes.map((theme) => (
                <option key={theme} value={theme}>
                  {theme}
                </option>
              ))}
            </select>
            <Icon className="field__chevron" name="chevron" />
          </label>

          <label className="field field--tag">
            <span className="visually-hidden">Filter by tag</span>
            <select
              onChange={(event) => apply(() => setTagFilter(event.target.value))}
              value={tagFilter}
            >
              <option value="">All tags</option>
              {tags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
            <Icon className="field__chevron" name="chevron" />
          </label>

          <label className="field field--sort">
            <span className="visually-hidden">Sort DreamSnaps</span>
            <Icon name="updown" />
            <select
              onChange={(event) => apply(() => setSort(parseSortValue(event.target.value)))}
              value={sortValue(sort)}
            >
              {PRIMARY_SORTS.map((option) => (
                <option key={sortValue(option)} value={sortValue(option)}>
                  {sortLabel(option)}
                </option>
              ))}
              <optgroup label="More">
                {SECONDARY_SORTS.map((option) => (
                  <option key={sortValue(option)} value={sortValue(option)}>
                    {sortLabel(option)}
                  </option>
                ))}
              </optgroup>
            </select>
            <Icon className="field__chevron" name="chevron" />
          </label>

          <label className="switch">
            <input
              checked={participatedOnly}
              name="participatedOnly"
              onChange={(event) => apply(() => setParticipatedOnly(event.target.checked))}
              role="switch"
              type="checkbox"
            />
            <span>My entries only</span>
          </label>
        </search>

        <div
          aria-label="Library view"
          className="seg seg--view"
          role="group"
          style={{ '--n': 2, '--i': view === 'grid' ? 0 : 1 } as CSSProperties}
        >
          <button
            aria-pressed={view === 'grid'}
            className="seg__item"
            onClick={() => setView('grid')}
            type="button"
          >
            <Icon name="view-grid" />
            <span className="seg__label">Grid</span>
          </button>
          <button
            aria-pressed={view === 'table'}
            className="seg__item"
            onClick={() => setView('table')}
            type="button"
          >
            <Icon name="view-table" />
            <span className="seg__label">Table</span>
          </button>
        </div>
      </div>

      <div className="library__status">
        {chips.length > 0 && (
          <ul aria-label="Active filters" className="chips" ref={chipsRef} role="list">
            {chips.map((chip) => (
              <li key={chip.key}>
                <span className="chip">
                  <span>{chip.label}</span>
                  <button aria-label={`Remove filter: ${chip.label}`} onClick={() => removeChip(chip)} type="button">
                    <Icon name="close" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
        {hasActiveFilter && (
          <button className="library__clear" onClick={clearFilters} type="button">
            Clear all
          </button>
        )}
        <p className="library__count mono" role="status">
          {status}
        </p>
      </div>

      {loading ? (
        <ul aria-hidden="true" className="snapgrid" role="list">
          {Array.from({ length: 8 }, (_, index) => (
            <li key={index}>
              <div className="snap snap--skeleton">
                <div className="snap__media" />
                <div className="snap__body">
                  <span className="skeleton-bar" style={{ inlineSize: '80%', blockSize: '1.1rem' }} />
                  <span className="skeleton-bar" style={{ inlineSize: '55%', blockSize: '0.9rem' }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : filtered.length === 0 ? (
        dreamsnaps.length > 0 ? (
          <EmptyState
            action={{ label: 'Clear all filters', onClick: clearFilters }}
            text="Try a different search or loosen a filter."
            title="No DreamSnaps match"
          />
        ) : (
          <EmptyState
            hint="Your images stay yours: add them through Git."
            text="DreamSnaps you add to the repository will show up here."
            title="Your library is waiting for its first snap"
          />
        )
      ) : (
        <>
          {view === 'grid' ? (
            <ul className="snapgrid" id={listId} role="list">
              {shown.map((snap) => (
                <SnapTile key={snap.id} onOpen={onOpen} snap={snap} />
              ))}
            </ul>
          ) : (
            <div id={listId}>
              <SnapTable captionId={`${uid}-caption`} onOpen={onOpen} onSort={sortBy} snaps={shown} sort={sort} />
            </div>
          )}

          {shown.length < filtered.length && (
            <div className="more">
              <button
                aria-controls={listId}
                className="btn btn--primary more__btn"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                type="button"
              >
                <Icon name="plus" />
                Show more
              </button>
              <p className="more__count mono">
                {formatNumber(shown.length)} of {formatNumber(filtered.length)} shown
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
