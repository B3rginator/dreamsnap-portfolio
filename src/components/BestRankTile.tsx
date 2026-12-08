import type { CSSProperties } from 'react';
import { formatNumber, getImageUrl, type DreamSnap } from '../data';
import { formatShortRange, hasRealImage, titleInitial } from '../lib/snaps';
import { Icon } from './Icon';

type Props = {
  snap: DreamSnap | null;
  loading: boolean;
  onOpen: (snap: DreamSnap) => void;
};

/** Feature tile for the best-ranked DreamSnap; its image is the page's LCP candidate. */
export function BestRankTile({ snap, loading, onOpen }: Props) {
  const style = { '--i': 0 } as CSSProperties;

  if (loading) {
    return (
      <div aria-hidden="true" className="tile rank rank--skeleton" style={style}>
        <span className="skeleton-bar" />
      </div>
    );
  }

  if (!snap) {
    return (
      <div className="tile rank rank--empty" style={style}>
        <span className="rank__tag">
          <Icon name="medal" /> Best rank
        </span>
        <p className="rank__empty">No ranks recorded yet.</p>
      </div>
    );
  }

  const digits = formatNumber(snap.ranking).replace(/\D/g, '').length;

  return (
    <button
      aria-haspopup="dialog"
      className="tile rank"
      onClick={() => onOpen(snap)}
      style={style}
      type="button"
    >
      {hasRealImage(snap) ? (
        <img
          alt=""
          className="rank__img"
          decoding="async"
          fetchPriority="high"
          height={1080}
          src={getImageUrl(snap.image)}
          width={1920}
        />
      ) : (
        <span aria-hidden="true" className="rank__plate">
          {titleInitial(snap.title)}
        </span>
      )}
      <span aria-hidden="true" className="rank__shade" />
      <span className="rank__tag">
        <Icon name="medal" /> Best rank
      </span>
      <span aria-hidden="true" className="rank__open">
        <Icon name="open" />
      </span>
      <span className="rank__body">
        <span className="rank__number" data-digits={digits > 4 ? 'long' : 'short'}>
          #{formatNumber(snap.ranking)}
        </span>
        <span className="rank__title">{snap.title}</span>
        <span className="rank__meta mono">
          {formatShortRange(snap.date, snap.endDate)} · Score {formatNumber(snap.score)}
        </span>
      </span>
    </button>
  );
}
