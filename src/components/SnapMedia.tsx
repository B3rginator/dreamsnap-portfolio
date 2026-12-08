import { useState } from 'react';
import { getImageUrl, type DreamSnap } from '../data';
import { hasRealImage } from '../lib/format';

type SnapMediaProps = {
  snap: DreamSnap;
  /** Empty for thumbnails inside a control that already names the snap. */
  alt?: string;
  /** Hero image only: eager + high priority, everything else lazy. */
  priority?: boolean;
  /** Show the title on the typographic plate (it is decorative either way). */
  plateTitle?: boolean;
};

/** The frame itself, or a typographic "No frame yet" plate when no image exists. */
export function SnapMedia({ snap, alt = '', priority = false, plateTitle = true }: SnapMediaProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!hasRealImage(snap) || failed) {
    return (
      <span aria-hidden="true" className="plate">
        <span className="plate-label">No frame yet</span>
        {plateTitle && <span className="plate-title">{snap.title}</span>}
      </span>
    );
  }

  return (
    <img
      alt={alt}
      className="frame-image"
      data-loaded={loaded || priority || undefined}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      height={1080}
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      onLoad={() => setLoaded(true)}
      src={getImageUrl(snap.image)}
      width={1920}
    />
  );
}
