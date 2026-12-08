import { useId } from 'react';
import type { DreamSnapSort } from '../data';
import type { AlbumFilters } from '../hooks/useAlbum';
import { Icon } from './Icon';

const SORT_OPTIONS: readonly { value: DreamSnapSort; label: string }[] = [
  { value: 'date', label: 'Newest first' },
  { value: 'score', label: 'Highest score' },
  { value: 'ranking', label: 'Best rank' },
  { value: 'moonstones', label: 'Most Moonstones' },
];

type AlbumToolbarProps = {
  filters: AlbumFilters;
  themes: string[];
  tags: string[];
  hasActiveFilter: boolean;
  onChange: (patch: Partial<AlbumFilters>) => void;
  onClear: () => void;
};

/** The album's search and filter controls, written up on a taped-on index card. */
export function AlbumToolbar({
  filters,
  themes,
  tags,
  hasActiveFilter,
  onChange,
  onClear,
}: AlbumToolbarProps) {
  const sortName = useId();

  return (
    <div className="index-wrap">
      <search aria-label="Search and filter DreamSnaps" className="index-card on-paper">
        <span aria-hidden="true" className="tape tape--rose index-tape" />
        <div className="toolbar-grid">
          <label className="field field--search">
            <span className="field-label hand">
              Find a snap<span className="visually-hidden"> by title, theme or tag</span>
            </span>
            <span className="search-box">
              <Icon name="search" />
              <input
                autoComplete="off"
                onChange={(event) => onChange({ search: event.target.value })}
                placeholder="title, theme or tag"
                spellCheck={false}
                type="search"
                value={filters.search}
              />
            </span>
          </label>

          <label className="field tag-field tag-field--theme">
            <span className="field-label hand">Theme</span>
            <select
              onChange={(event) => onChange({ theme: event.target.value })}
              value={filters.theme}
            >
              <option value="">All themes</option>
              {themes.map((theme) => (
                <option key={theme} value={theme}>
                  {theme}
                </option>
              ))}
            </select>
            <Icon className="tag-chevron" name="chevron" />
          </label>

          <label className="field tag-field tag-field--tag">
            <span className="field-label hand">Tag</span>
            <select onChange={(event) => onChange({ tag: event.target.value })} value={filters.tag}>
              <option value="">All tags</option>
              {tags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
            <Icon className="tag-chevron" name="chevron" />
          </label>

          <fieldset className="field sort-set">
            <legend className="field-label hand">Sort by</legend>
            <div className="chips">
              {SORT_OPTIONS.map((option) => (
                <label className="chip" key={option.value}>
                  <input
                    checked={filters.sort === option.value}
                    name={sortName}
                    onChange={() => onChange({ sort: option.value })}
                    type="radio"
                    value={option.value}
                  />
                  <span className="chip-face">
                    <Icon name="check" />
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="toolbar-actions">
            <label className="stamp-check">
              <input
                checked={filters.mineOnly}
                name="participatedOnly"
                onChange={(event) => onChange({ mineOnly: event.target.checked })}
                type="checkbox"
              />
              <span>My entries only</span>
            </label>
            {hasActiveFilter && (
              <button className="pencil-link" onClick={onClear} type="button">
                Clear filters
              </button>
            )}
          </div>
        </div>
      </search>
    </div>
  );
}
