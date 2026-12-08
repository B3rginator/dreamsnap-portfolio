import { useState } from 'react';
import { getImageUrl, type DreamSnap } from '../data';
import { getSnapAlt, hasPhoto } from '../lib/format';
import { PhotoDoodle } from './Doodles';

type SnapPhotoProps = {
  snap: DreamSnap;
  /** The page's main image: loaded eagerly with high fetch priority. */
  priority?: boolean;
  /** The title is written right beside the photo, so it needs no alt text of its own. */
  decorative?: boolean;
};

/** A snap's screenshot, or a deliberate pencil-sketch stand-in when no photo exists yet. */
export function SnapPhoto({ snap, priority = false, decorative = false }: SnapPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (!hasPhoto(snap) || failed) {
    return (
      <span aria-hidden="true" className="photo is-empty">
        <PhotoDoodle variant={snap.id % 3} />
        <span className="photo-note hand">photo coming soon</span>
      </span>
    );
  }

  return (
    <span className="photo">
      <img
        alt={decorative ? '' : getSnapAlt(snap)}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        height={1080}
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        src={getImageUrl(snap.image)}
        width={1920}
      />
    </span>
  );
}
