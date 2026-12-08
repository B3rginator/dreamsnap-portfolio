import { useId, useMemo, type CSSProperties } from 'react';
import { formatNumber, sortDreamSnaps, type DreamSnap } from '../data';
import { listRankRatio, scoreCeiling, type MetricKey } from '../lib/insights';
import { formatRank, formatShortRange } from '../lib/snaps';
import { EmptyState } from './EmptyState';
import { Icon } from './Icon';
import { SnapPicture } from './Picture';
import { SegmentedTabs, type TabOption } from './Tabs';

type Props = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  metric: MetricKey;
  tabs: TabOption<MetricKey>[];
  onMetricChange: (metric: MetricKey) => void;
  onOpen: (snap: DreamSnap) => void;
};

/** Top 10 as a scoreboard: medal blocks, thumbnails and value bars (longest = best). */
export function Leaderboard({ dreamsnaps, loading, metric, tabs, onMetricChange, onOpen }: Props) {
  const uid = useId();

  const items = useMemo(() => {
    const eligible = metric === 'ranking' ? dreamsnaps.filter((snap) => snap.ranking > 0) : dreamsnaps;
    return sortDreamSnaps(eligible, metric).slice(0, 10);
  }, [dreamsnaps, metric]);

  const ceiling = scoreCeiling(items);
  const best = items.length ? Math.min(...items.map((snap) => snap.ranking || Infinity)) : 0;
  const worst = items.length ? Math.max(...items.map((snap) => snap.ranking)) : 0;

  return (
    <section aria-labelledby={`${uid}-title`} className="section" id="leaderboard">
      <div className="section__head">
        <h2 className="section__title" id={`${uid}-title`}>
          <Icon name="podium" />
          Leaderboard
        </h2>
        <SegmentedTabs
          id={`${uid}-tab`}
          label="Leaderboard ranking"
          onChange={onMetricChange}
          options={tabs}
          value={metric}
        />
      </div>

      <div aria-busy={loading} aria-labelledby={`${uid}-tab-${metric}`} role="tabpanel">
        {loading ? (
          <ol aria-hidden="true" className="board" role="list">
            {Array.from({ length: 5 }, (_, index) => (
              <li className="board__row board__row--skeleton" key={index}>
                <span className="skeleton-bar" />
              </li>
            ))}
          </ol>
        ) : items.length ? (
          <>
            <ol className="board" role="list">
              {items.map((snap, index) => {
                const place = index + 1;
                const ratio =
                  metric === 'score'
                    ? Math.min(1, snap.score / ceiling)
                    : listRankRatio(snap.ranking, best, worst);
                const value = metric === 'score' ? formatNumber(snap.score) : formatRank(snap.ranking);

                return (
                  <li
                    className="board__row"
                    data-metric={metric}
                    data-place={place <= 3 ? place : undefined}
                    key={snap.id}
                    style={{ '--bar': ratio } as CSSProperties}
                  >
                    <span className="medal">
                      <span className="visually-hidden">Place </span>
                      {place}
                    </span>
                    <span className="board__thumb">
                      <SnapPicture snap={snap} />
                    </span>
                    <div className="board__copy">
                      <h3 className="board__title">
                        <button
                          aria-haspopup="dialog"
                          className="board__open"
                          onClick={() => onOpen(snap)}
                          type="button"
                        >
                          {snap.title}
                        </button>
                      </h3>
                      <p className="board__meta mono">
                        {snap.theme !== snap.title && `${snap.theme} · `}
                        {formatShortRange(snap.date, snap.endDate)}
                      </p>
                    </div>
                    <div className="board__score">
                      <span aria-hidden="true" className="board__bar">
                        <span className="board__fill" />
                      </span>
                      <span className="board__value num">
                        <span className="visually-hidden">{metric === 'score' ? 'Score ' : 'Rank '}</span>
                        {value}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="board__note">
              {metric === 'score'
                ? 'Bars show each score on a 0 to 100 scale.'
                : 'Bars compare these ten: a longer bar means a better rank.'}
            </p>
          </>
        ) : (
          <EmptyState
            hint="Add scores through Git and they will appear here."
            text={metric === 'ranking' ? 'No ranked DreamSnaps yet.' : 'No DreamSnaps yet.'}
            title="The scoreboard is empty"
          />
        )}
      </div>
    </section>
  );
}
