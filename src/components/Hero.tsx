import { useState } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { formatRank, formatShortRange, hasRealImage, snapAlt } from '../lib/format';
import { Icon } from './Icon';
import { SnapMedia } from './SnapMedia';

type HeroProps = {
  loading: boolean;
  failed: boolean;
  best: DreamSnap | null;
  onOpen: (snap: DreamSnap) => void;
};

/** Full-bleed poster for the best-ranked frame; typographic fallback when there is none. */
export function Hero({ loading, failed, best, onOpen }: HeroProps) {
  const [paused, setPaused] = useState(false);

  if (best) {
    return (
      <section
        aria-labelledby="featured-title"
        className="hero"
        data-paused={paused || undefined}
        id="featured"
        key="frame"
      >
        <div className="hero-media">
          <SnapMedia alt={snapAlt(best)} plateTitle={false} priority snap={best} />
        </div>
        <div aria-hidden="true" className="hero-scrim" />
        <div className="hero-copy">
          <p className="eyebrow eyebrow--accent">Best rank · {formatRank(best.ranking)}</p>
          <h2 className="hero-title" id="featured-title">
            {best.title}
          </h2>
          <p className="hero-meta">
            <span>{formatShortRange(best.date, best.endDate)}</span>
            <span>Score {formatNumber(best.score)}</span>
          </p>
          <div className="hero-actions">
            <button aria-haspopup="dialog" className="ulink" onClick={() => onOpen(best)} type="button">
              View frame
            </button>
            <a className="ulink" href="#collection">
              Enter the collection
              <Icon name="arrow-down" />
            </a>
            {hasRealImage(best) && (
              <button
                className="ulink hero-motion"
                onClick={() => setPaused((value) => !value)}
                type="button"
              >
                {paused ? 'Play motion' : 'Pause motion'}
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-busy={loading}
      aria-label={loading ? 'Featured frame' : undefined}
      aria-labelledby={loading ? undefined : 'featured-title'}
      className={loading ? 'hero hero--loading' : 'hero hero--poster'}
      id="featured"
      key="poster"
    >
      {loading ? (
        <div className="hero-copy">
          <div aria-label="Loading the collection" className="line-loader" role="progressbar" />
          <p className="eyebrow">Loading the collection…</p>
        </div>
      ) : (
        <div className="hero-copy">
          <p className="eyebrow eyebrow--accent">
            {failed ? 'Gallery unavailable' : 'No ranks recorded yet'}
          </p>
          <h2 className="hero-title" id="featured-title">
            Dream<span className="italic">Snaps</span>
          </h2>
          <p className="hero-meta">
            <span>A personal gallery of results and Moonstones.</span>
          </p>
          <div className="hero-actions">
            <a className="ulink" href="#collection">
              Enter the collection
              <Icon name="arrow-down" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
