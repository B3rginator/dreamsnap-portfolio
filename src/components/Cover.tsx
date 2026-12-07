import { useId } from 'react';
import { formatNumber, type DreamSnap } from '../data';
import { formatRank, formatShortRange } from '../lib/format';
import type { Metrics } from '../lib/metrics';
import { CurlyArrow, SparkleCluster, Squiggle } from './Doodles';
import { Icon } from './Icon';
import { SnapPhoto } from './SnapPhoto';
import { StickerBadge } from './StickerBadge';

type CoverProps = {
  loading: boolean;
  loadError: string;
  invalidCount: number;
  metrics: Metrics;
  onOpen: (snap: DreamSnap) => void;
};

function FeaturePolaroid({
  snap,
  loading,
  onOpen,
}: {
  snap: DreamSnap | null;
  loading: boolean;
  onOpen: (snap: DreamSnap) => void;
}) {
  const uid = useId();
  const titleId = `${uid}-title`;
  const dateId = `${uid}-date`;
  const rankId = `${uid}-rank`;

  if (!snap) {
    return (
      <figure className="feature">
        <div aria-hidden={loading ? 'true' : undefined} className="polaroid polaroid--feature is-blank">
          <span className="tape tape--butter feature-tape-a" aria-hidden="true" />
          <span className="tape tape--rose feature-tape-b" aria-hidden="true" />
          <span className="photo is-blank" />
          <span className="polaroid-caption">
            <span className="polaroid-title hand">{loading ? 'Loading rank…' : 'No ranks recorded'}</span>
          </span>
        </div>
      </figure>
    );
  }

  return (
    <figure className="feature">
      <button
        aria-describedby={rankId}
        aria-haspopup="dialog"
        aria-labelledby={`${titleId} ${dateId}`}
        className="snap-wrap feature-btn"
        onClick={() => onOpen(snap)}
        type="button"
      >
        <span className="polaroid polaroid--feature">
          <span aria-hidden="true" className="tape tape--butter feature-tape-a" />
          <span aria-hidden="true" className="tape tape--rose feature-tape-b" />
          <SnapPhoto priority snap={snap} />
          <span className="polaroid-caption">
            <span className="polaroid-title hand" id={titleId}>
              {snap.title}
            </span>{' '}
            <span className="polaroid-date" id={dateId}>
              {formatShortRange(snap.date, snap.endDate)}
            </span>
          </span>
        </span>
      </button>
      <figcaption className="annotation" id={rankId}>
        <CurlyArrow className="annotation-arrow" />
        <span className="annotation-text hand">
          Best rank <span className="num">{formatRank(snap.ranking)}</span>!
        </span>
      </figcaption>
    </figure>
  );
}

/** Album cover: hand-lettered title, number stickers and the best-rank polaroid. */
export function Cover({ loading, loadError, invalidCount, metrics, onOpen }: CoverProps) {
  const waiting = loading || Boolean(loadError);
  const show = (value: number) => (waiting ? '—' : formatNumber(value));

  return (
    <section aria-labelledby="cover-title" className="cover" id="cover">
      <div className="page">
        <div className="album-page on-paper">
          <span aria-hidden="true" className="tape tape--sky page-tape page-tape--a" />
          <span aria-hidden="true" className="tape tape--butter page-tape page-tape--b" />
          <div className="cover-grid">
            <div className="cover-copy">
              <h1 className="cover-title" id="cover-title">
                <span className="cover-title-my hand">My</span>{' '}
                <span className="cover-title-main">
                  DreamSnaps
                  <Squiggle className="cover-squiggle" />
                </span>
                <SparkleCluster className="cover-sparkles" />
              </h1>
              <p className="cover-tagline hand">Every challenge, snapped &amp; taped in.</p>
              {loadError && (
                <p className="pinned-note is-error" role="alert">
                  <Icon name="alert" />
                  <span>{loadError}</span>
                </p>
              )}
              <div className="notice-slot" role="status">
                {!loadError && invalidCount > 0 && (
                  <p className="pinned-note">
                    <Icon name="alert" />
                    <span>
                      {invalidCount} invalid or duplicate {invalidCount === 1 ? 'entry was' : 'entries were'}{' '}
                      skipped. Check dreamsnaps.json.
                    </span>
                  </p>
                )}
              </div>
              {loading && <p className="visually-hidden">Loading your DreamSnaps…</p>}
            </div>

            <FeaturePolaroid loading={loading} onOpen={onOpen} snap={metrics.bestRankingSnap} />

            <ul aria-label="Overview" className="stickers" role="list">
              <StickerBadge
                icon="photo"
                label="Snaps entered"
                tilt={-4}
                tone="butter"
                value={show(metrics.participatedCount)}
              />
              <StickerBadge
                icon="gem"
                label="Moonstones"
                tilt={3}
                tone="sky"
                value={show(metrics.totalMoonstones)}
              />
              <StickerBadge
                icon="sparkle"
                label="Average score"
                tilt={-2}
                tone="mint"
                value={show(metrics.averageScore)}
              />
              <StickerBadge
                icon="trophy"
                label="Highest score"
                tilt={4}
                tone="rose"
                value={show(metrics.highestScore)}
              />
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
