import { useState } from 'react';
import { getImageUrl, type DreamSnap } from '../data';
import { hasRealImage, plateHue, titleInitial } from '../lib/snaps';

/** "Empty trophy slot": a flat colour plate for entries without a screenshot. Decorative. */
export function NoImagePlate({ snap }: { snap: DreamSnap }) {
  return (
    <div aria-hidden="true" className={`plate plate--${plateHue(snap)}`}>
      <span className="plate__initial">{titleInitial(snap.title)}</span>
      <span className="plate__label">No screenshot</span>
    </div>
  );
}

/**
 * The screenshot, or a plate when there is none (the shared placeholder is never shown).
 * alt is empty on purpose: the title is rendered right next to every thumbnail.
 */
export function SnapPicture({ snap }: { snap: DreamSnap }) {
  const [failed, setFailed] = useState(false);

  if (!hasRealImage(snap) || failed) {
    return <NoImagePlate snap={snap} />;
  }

  return (
    <img
      alt=""
      className="picture"
      decoding="async"
      height={1080}
      loading="lazy"
      onError={() => setFailed(true)}
      src={getImageUrl(snap.image)}
      width={1920}
    />
  );
}
