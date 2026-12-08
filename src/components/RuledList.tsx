import { useId } from 'react';
import type { DreamSnap } from '../data';
import { formatShortRange, showsTheme } from '../lib/format';
import type { HighscoreKey } from '../lib/metrics';
import { highscoreValue } from './Podium';

type RuledListProps = {
  snaps: DreamSnap[];
  metric: HighscoreKey;
  firstPlace: number;
  onOpen: (snap: DreamSnap) => void;
};

function RuledRow({
  snap,
  place,
  metric,
  onOpen,
}: {
  snap: DreamSnap;
  place: number;
  metric: HighscoreKey;
  onOpen: (snap: DreamSnap) => void;
}) {
  const uid = useId();
  const metaId = `${uid}-meta`;
  const valueId = `${uid}-value`;
  const meta = [showsTheme(snap) ? snap.theme : null, formatShortRange(snap.date, snap.endDate)]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className="ruled-row">
      <span aria-hidden="true" className="ruled-ordinal hand">
        {place}.
      </span>
      <div className="ruled-main">
        <button
          aria-describedby={`${metaId} ${valueId}`}
          aria-haspopup="dialog"
          className="snap ruled-name"
          data-snap-id={snap.id}
          onClick={() => onOpen(snap)}
          type="button"
        >
          {snap.title}
        </button>
        <span className="ruled-meta" id={metaId}>
          {meta}
        </span>
      </div>
      <span aria-hidden="true" className="ruled-leader" />
      <span className="ruled-value num" id={valueId}>
        <span className="visually-hidden">Place {place}: </span>
        {highscoreValue(snap, metric)}
      </span>
    </li>
  );
}

/** Ranks 4–10 written out on a ruled notebook page. */
export function RuledList({ snaps, metric, firstPlace, onOpen }: RuledListProps) {
  return (
    <div className="ruled-page on-paper">
      <h3 className="ruled-title hand">Also in the top ten</h3>
      <ol
        aria-label={`Places ${firstPlace} to ${firstPlace + snaps.length - 1}`}
        className="ruled"
        role="list"
        start={firstPlace}
      >
        {snaps.map((snap, index) => (
          <RuledRow
            key={snap.id}
            metric={metric}
            onOpen={onOpen}
            place={firstPlace + index}
            snap={snap}
          />
        ))}
      </ol>
    </div>
  );
}
