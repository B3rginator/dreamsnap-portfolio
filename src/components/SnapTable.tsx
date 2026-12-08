import { formatNumber, type DreamSnap } from '../data';
import { formatRank, formatShortRange } from '../lib/snaps';
import type { SortKey, SortState } from '../lib/sorting';
import { Icon } from './Icon';
import { SnapPicture } from './Picture';

type SortHeaderProps = {
  label: string;
  sortKey: SortKey;
  sort: SortState;
  numeric?: boolean;
  onSort: (key: SortKey) => void;
};

/** Sortable column header: the <button> sits inside the <th>; aria-sort lives on the <th>. */
function SortHeader({ label, sortKey, sort, numeric, onSort }: SortHeaderProps) {
  const active = sort.key === sortKey;

  return (
    <th
      aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
      className={numeric ? 'is-num' : undefined}
      scope="col"
    >
      <button aria-description="Sortable" onClick={() => onSort(sortKey)} type="button">
        {label}
        <Icon className="sort__idle" name="updown" />
        <Icon className="sort__dir" name="arrow-up" />
      </button>
    </th>
  );
}

type Props = {
  snaps: DreamSnap[];
  sort: SortState;
  captionId: string;
  onSort: (key: SortKey) => void;
  onOpen: (snap: DreamSnap) => void;
};

/**
 * Real <table>. Above ~40rem it is a normal table with a sticky header; below that each row
 * becomes a stacked card (container query) and sorting stays available through the Sort select.
 */
export function SnapTable({ snaps, sort, captionId, onSort, onOpen }: Props) {
  return (
    <div className="tablewrap">
      <table className="snaptable" role="table">
        <caption className="visually-hidden" id={captionId}>
          DreamSnaps table
        </caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col">
              <span className="visually-hidden">Preview</span>
            </th>
            <SortHeader label="Date" onSort={onSort} sort={sort} sortKey="date" />
            <SortHeader label="Title" onSort={onSort} sort={sort} sortKey="title" />
            <SortHeader label="Score" numeric onSort={onSort} sort={sort} sortKey="score" />
            <SortHeader label="Rank" numeric onSort={onSort} sort={sort} sortKey="ranking" />
            <SortHeader label="Moonstones" numeric onSort={onSort} sort={sort} sortKey="moonstones" />
          </tr>
        </thead>
        <tbody role="rowgroup">
          {snaps.map((snap) => (
            <tr key={snap.id} role="row">
              <td className="t-thumb" role="cell">
                <div className="t-thumb__frame">
                  <SnapPicture snap={snap} />
                </div>
              </td>
              <td className="t-date mono" role="cell">
                <span className="t-label">Date</span>
                {formatShortRange(snap.date, snap.endDate)}
              </td>
              <th className="t-title" role="rowheader" scope="row">
                <button
                  aria-haspopup="dialog"
                  className="t-title__open"
                  onClick={() => onOpen(snap)}
                  type="button"
                >
                  {snap.title}
                </button>
                {snap.theme !== snap.title && <span className="t-theme">{snap.theme}</span>}
              </th>
              <td className="t-stat t-stat--blue mono" role="cell">
                <span className="t-label">Score</span>
                <Icon name="bolt" />
                {formatNumber(snap.score)}
              </td>
              <td className="t-stat t-stat--violet mono" role="cell">
                <span className="t-label">Rank</span>
                <Icon name="medal" />
                {formatRank(snap.ranking)}
              </td>
              <td className="t-stat t-stat--teal mono" role="cell">
                <span className="t-label">Moonstones</span>
                <Icon name="gem" />
                {formatNumber(snap.rewards.moonstones)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
