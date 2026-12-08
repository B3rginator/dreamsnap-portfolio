import { useId } from 'react';
import type { DreamSnapSort } from '../data';
import { Icon } from './Icon';

export const SORT_OPTIONS: {
  value: DreamSnapSort;
  label: string;
  before?: string;
  after?: string;
  name: string;
}[] = [
  { value: 'date', label: 'Newest', after: ' first', name: 'Newest first' },
  { value: 'score', label: 'Score', before: 'Highest ', name: 'Highest score' },
  { value: 'ranking', label: 'Rank', before: 'Best ', name: 'Best rank' },
  { value: 'moonstones', label: 'Moonstones', before: 'Most ', name: 'Most Moonstones' },
];

type IndexBarProps = {
  search: string;
  themeFilter: string;
  tagFilter: string;
  sort: DreamSnapSort;
  mineOnly: boolean;
  themes: string[];
  tags: string[];
  hasActiveFilter: boolean;
  onSearch: (value: string) => void;
  onTheme: (value: string) => void;
  onTag: (value: string) => void;
  onSort: (value: DreamSnapSort) => void;
  onMineOnly: (value: boolean) => void;
  onClear: () => void;
};

// The native `switch` attribute is progressive enhancement; role="switch" keeps the semantics everywhere.
const nativeSwitch = { switch: '' } as object;

/** Typographic index bar: borderless fields, text-like selects, a text segmented sort, one switch. */
export function IndexBar(props: IndexBarProps) {
  const id = useId();

  return (
    <search aria-label="Search and filter the collection" className="index-bar">
      <div className="field field--search">
        <label className="eyebrow" htmlFor={`${id}-search`}>
          Search
        </label>
        <input
          autoComplete="off"
          id={`${id}-search`}
          onChange={(event) => props.onSearch(event.target.value)}
          placeholder="Title, theme or tag"
          type="search"
          value={props.search}
        />
      </div>

      <div className="field">
        <label className="eyebrow" htmlFor={`${id}-theme`}>
          Theme
        </label>
        <span className="select-wrap">
          <select
            id={`${id}-theme`}
            onChange={(event) => props.onTheme(event.target.value)}
            value={props.themeFilter}
          >
            <option value="">All themes</option>
            {props.themes.map((theme) => (
              <option key={theme} value={theme}>
                {theme}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" />
        </span>
      </div>

      <div className="field">
        <label className="eyebrow" htmlFor={`${id}-tag`}>
          Tag
        </label>
        <span className="select-wrap">
          <select
            id={`${id}-tag`}
            onChange={(event) => props.onTag(event.target.value)}
            value={props.tagFilter}
          >
            <option value="">All tags</option>
            {props.tags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" />
        </span>
      </div>

      <fieldset className="field sort">
        <legend className="eyebrow">Sort</legend>
        <div className="sort-options">
          {SORT_OPTIONS.map((option) => (
            <label className="ulink sort-option" key={option.value}>
              <input
                checked={props.sort === option.value}
                name={`${id}-sort`}
                onChange={() => props.onSort(option.value)}
                type="radio"
                value={option.value}
              />
              <span>
                {option.before && <span className="visually-hidden">{option.before}</span>}
                {option.label}
                {option.after && <span className="visually-hidden">{option.after}</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="index-bar-end">
        <label className="switch">
          <input
            checked={props.mineOnly}
            name="participatedOnly"
            onChange={(event) => props.onMineOnly(event.target.checked)}
            role="switch"
            type="checkbox"
            {...nativeSwitch}
          />
          <span className="eyebrow">My entries only</span>
        </label>
        {props.hasActiveFilter && (
          <button className="ulink" onClick={props.onClear} type="button">
            Clear filters
          </button>
        )}
      </div>
    </search>
  );
}
