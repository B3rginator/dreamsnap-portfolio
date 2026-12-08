import type { CSSProperties } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { formatRank, formatShortRange, hasRealImage } from '../lib/format';
import { Icon } from './Icon';
import { SnapMedia } from './SnapMedia';

type TileProps = {
  snap: DreamSnap;
  feature: boolean;
  onOpen: (snap: DreamSnap) => void;
};

function Tile({ snap, feature, onOpen }: TileProps) {
  const plate = !hasRealImage(snap);

  return (
    <li className="mosaic-item" data-feature={feature || undefined}>
      <button
        aria-haspopup="dialog"
        className="tile"
        data-plate={plate || undefined}
        onClick={() => onOpen(snap)}
        type="button"
      >
        <span className="tile-media">
          <SnapMedia snap={snap} />
        </span>
        <span className="tile-caption">
          <span className={plate ? 'tile-title visually-hidden' : 'tile-title'}>{snap.title}</span>
          {snap.theme !== snap.title && <span className="tile-theme">{snap.theme}</span>}
          <span className="tile-meta">
            <span className="tile-date">{formatShortRange(snap.date, snap.endDate)}</span>
            <span className="tile-stats">
              <span>
                <Icon name="spark" />
                <span className="visually-hidden">Score </span>
                {formatNumber(snap.score)}
              </span>
              <span>
                <span className="visually-hidden">Rank </span>
                {formatRank(snap.ranking)}
              </span>
              <span>
                <Icon name="moon" />
                <span className="visually-hidden">Moonstones </span>
                {formatNumber(snap.rewards.moonstones)}
              </span>
            </span>
          </span>
        </span>
      </button>
    </li>
  );
}

type MosaicProps = {
  id: string;
  items: DreamSnap[];
  features: boolean[];
  columns: number;
  onOpen: (snap: DreamSnap) => void;
};

/** Contact-sheet grid: edge-to-edge 16:9 frames with a 2×2 rhythm frame every ~7th tile. */
export function Mosaic({ id, items, features, columns, onOpen }: MosaicProps) {
  return (
    <ul
      className="mosaic"
      id={id}
      role="list"
      style={{ '--cols': columns } as CSSProperties}
    >
      {items.map((snap, index) => (
        <Tile feature={features[index]} key={snap.id} onOpen={onOpen} snap={snap} />
      ))}
    </ul>
  );
}

export function MosaicSkeleton({ columns }: { columns: number }) {
  return (
    <ul
      aria-hidden="true"
      className="mosaic mosaic--skeleton"
      style={{ '--cols': columns } as CSSProperties}
    >
      {Array.from({ length: columns * 2 }, (_, index) => (
        <li className="mosaic-item" key={index}>
          <span className="tile tile--skeleton" />
        </li>
      ))}
    </ul>
  );
}
