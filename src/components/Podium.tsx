import { useId } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { formatRank } from '../lib/format';
import type { HighscoreKey } from '../lib/metrics';
import { cssVars } from '../lib/shapes';
import { placeLabel, Rosette, type Place } from './Rosette';
import { SnapPhoto } from './SnapPhoto';

type PodiumProps = {
  snaps: DreamSnap[];
  metric: HighscoreKey;
  onOpen: (snap: DreamSnap) => void;
};

const TILTS = [-1.6, 1.3, -0.9];

export function highscoreValue(snap: DreamSnap, metric: HighscoreKey): string {
  return metric === 'score' ? formatNumber(snap.score) : formatRank(snap.ranking);
}

function PodiumItem({
  snap,
  place,
  metric,
  onOpen,
}: {
  snap: DreamSnap;
  place: Place;
  metric: HighscoreKey;
  onOpen: (snap: DreamSnap) => void;
}) {
  const valueId = `${useId()}-value`;

  return (
    <li className={`podium-item podium-item--${place}`}>
      <div className="podium-card">
        <Rosette place={place} />
        <article
          className="polaroid is-card"
          data-tape={place % 4}
          style={cssVars({ '--tilt': `${TILTS[place - 1]}deg` })}
        >
          <SnapPhoto decorative snap={snap} />
          <div className="polaroid-caption">
            <h3 className="polaroid-title hand">
              <button
                aria-describedby={valueId}
                aria-haspopup="dialog"
                className="snap"
                data-snap-id={snap.id}
                onClick={() => onOpen(snap)}
                type="button"
              >
                <span className="polaroid-title-text">{snap.title}</span>
              </button>
            </h3>
            <p className="podium-score" id={valueId}>
              <span className="visually-hidden">{placeLabel(place)}: </span>
              <span className="podium-value num">{highscoreValue(snap, metric)}</span>{' '}
              <span className="podium-unit">{metric === 'score' ? 'score' : 'rank'}</span>
            </p>
          </div>
        </article>
      </div>
    </li>
  );
}

/** Top three standing on a wooden shelf. */
export function Podium({ snaps, metric, onOpen }: PodiumProps) {
  return (
    <ol aria-label="Top three" className="podium" role="list">
      {snaps.map((snap, index) => (
        <PodiumItem
          key={snap.id}
          metric={metric}
          onOpen={onOpen}
          place={(index + 1) as Place}
          snap={snap}
        />
      ))}
    </ol>
  );
}
