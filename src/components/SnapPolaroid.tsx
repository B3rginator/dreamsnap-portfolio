import { useId } from 'react';
import type { DreamSnap } from '../data';
import { formatShortRange, showsTheme } from '../lib/format';
import { cssVars } from '../lib/shapes';
import { SnapPhoto } from './SnapPhoto';
import { StatStamps } from './StatStamps';

type SnapPolaroidProps = {
  snap: DreamSnap;
  /** Position in the visible list; drives the drop-in stagger of the first screenful. */
  index: number;
  /** Level of the title heading: 4 below month headings, 3 when the list has none. */
  headingLevel: 3 | 4;
  onOpen: (snap: DreamSnap) => void;
};

const DROP_IN_COUNT = 8;

/**
 * One snap as a taped-in polaroid. The title is the single button; its hit area is stretched
 * over the whole frame, so keyboard users get one stop per polaroid and the label is exactly its text.
 */
export function SnapPolaroid({ snap, index, headingLevel, onOpen }: SnapPolaroidProps) {
  const uid = useId();
  const themeId = `${uid}-theme`;
  const dateId = `${uid}-date`;
  const statsId = `${uid}-stats`;
  const withTheme = showsTheme(snap);
  const Heading = headingLevel === 3 ? 'h3' : 'h4';

  return (
    <li
      className="snap-item"
      data-drop={index < DROP_IN_COUNT ? '' : undefined}
      style={cssVars({ '--i': index })}
    >
      <article className="polaroid is-card" data-tape={snap.id % 4}>
        <SnapPhoto decorative snap={snap} />
        <div className="polaroid-caption">
          <Heading className="polaroid-title hand">
            <button
              aria-describedby={withTheme ? `${themeId} ${dateId} ${statsId}` : `${dateId} ${statsId}`}
              aria-haspopup="dialog"
              className="snap"
              data-snap-id={snap.id}
              onClick={() => onOpen(snap)}
              type="button"
            >
              <span className="polaroid-title-text">{snap.title}</span>
            </button>
          </Heading>
          {withTheme && (
            <p className="polaroid-theme" id={themeId}>
              {snap.theme}
            </p>
          )}
          <p className="polaroid-date" id={dateId}>
            {formatShortRange(snap.date, snap.endDate)}
          </p>
          <StatStamps id={statsId} snap={snap} />
        </div>
      </article>
    </li>
  );
}

/** Blank taped polaroids with a soft pulse while the data loads. */
export function SnapPolaroidSkeletons({ count = 4 }: { count?: number }) {
  return (
    <ul aria-hidden="true" className="snap-grid" role="presentation">
      {Array.from({ length: count }, (_, index) => (
        <li className="snap-item" key={index}>
          <span className="polaroid is-skeleton" data-tape={index % 4}>
            <span className="photo is-blank" />
            <span className="polaroid-caption">
              <span className="skeleton-line" />
              <span className="skeleton-line is-short" />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
