import { formatNumber, type DreamSnap } from '../data';
import { formatRank, formatShortRange } from '../lib/snaps';
import { Icon } from './Icon';
import { SnapPicture } from './Picture';

type Props = {
  snap: DreamSnap;
  onOpen: (snap: DreamSnap) => void;
};

/** Grid tile. The title button is stretched over the whole card (one tab stop per tile). */
export function SnapTile({ snap, onOpen }: Props) {
  return (
    <li>
      <article className="snap">
        <div className="snap__media">
          <SnapPicture snap={snap} />
          <dl className="snap__stats">
            <div className="stat-chip stat-chip--blue">
              <dt className="visually-hidden">Score</dt>
              <dd>
                <Icon name="bolt" />
                {formatNumber(snap.score)}
              </dd>
            </div>
            <div className="stat-chip stat-chip--violet">
              <dt className="visually-hidden">Rank</dt>
              <dd>
                <Icon name="medal" />
                {formatRank(snap.ranking)}
              </dd>
            </div>
            <div className="stat-chip stat-chip--teal">
              <dt className="visually-hidden">Moonstones</dt>
              <dd>
                <Icon name="gem" />
                {formatNumber(snap.rewards.moonstones)}
              </dd>
            </div>
          </dl>
        </div>
        <div className="snap__body">
          <h3 className="snap__title">
            <button
              aria-haspopup="dialog"
              className="snap__open"
              onClick={() => onOpen(snap)}
              type="button"
            >
              {snap.title}
            </button>
          </h3>
          <p className="snap__meta mono">{formatShortRange(snap.date, snap.endDate)}</p>
          {snap.theme !== snap.title && <p className="snap__theme">{snap.theme}</p>}
        </div>
      </article>
    </li>
  );
}
