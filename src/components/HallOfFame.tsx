import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { formatNumber, sortDreamSnaps, type DreamSnap } from '../data';
import { formatRank, formatShortRange, pad2 } from '../lib/format';
import { HistoryChart, type Metric } from './HistoryChart';
import { SnapMedia } from './SnapMedia';

const TABS: { key: Metric; label: string }[] = [
  { key: 'score', label: 'Highest score' },
  { key: 'ranking', label: 'Best rank' },
];

function topTen(dreamsnaps: DreamSnap[], metric: Metric): DreamSnap[] {
  const eligible = metric === 'ranking' ? dreamsnaps.filter((snap) => snap.ranking > 0) : dreamsnaps;
  return sortDreamSnaps(eligible, metric).slice(0, 10);
}

type HallOfFameProps = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  onOpen: (snap: DreamSnap, items: DreamSnap[]) => void;
};

export function HallOfFame({ dreamsnaps, loading, onOpen }: HallOfFameProps) {
  const id = useId();
  const [active, setActive] = useState<Metric>('score');
  const tabRefs = useRef<Record<Metric, HTMLButtonElement | null>>({ score: null, ranking: null });
  const lists = useMemo(
    () => ({ score: topTen(dreamsnaps, 'score'), ranking: topTen(dreamsnaps, 'ranking') }),
    [dreamsnaps],
  );

  function select(key: Metric) {
    setActive(key);
    tabRefs.current[key]?.focus();
  }

  // Selection follows focus, like a native radio group.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((tab) => tab.key === active);
    const moves: Record<string, number> = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    };
    if (event.key in moves) {
      event.preventDefault();
      select(TABS[moves[event.key]].key);
    }
  }

  return (
    <section aria-busy={loading} aria-labelledby="hall-title" className="fame" id="hall-of-fame">
      <div className="section-head reveal">
        <h2 className="section-title" id="hall-title">
          Hall of <span className="italic">Fame</span>
        </h2>
        <div aria-label="Hall of Fame ranking" className="tabs" onKeyDown={onKeyDown} role="tablist">
          {TABS.map(({ key, label }) => (
            <button
              aria-selected={active === key}
              className="ulink"
              id={`${id}-tab-${key}`}
              key={key}
              onClick={() => setActive(key)}
              ref={(element) => {
                tabRefs.current[key] = element;
              }}
              role="tab"
              tabIndex={active === key ? 0 : -1}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {TABS.map(({ key }) => {
        const items = lists[key];
        return (
          <div
            aria-labelledby={`${id}-tab-${key}`}
            className="fame-panel"
            hidden={active !== key}
            key={key}
            role="tabpanel"
          >
            {loading ? (
              <ol aria-hidden="true" className="rank-list rank-list--skeleton">
                {Array.from({ length: 5 }, (_, index) => (
                  <li className="rank-skeleton-row" key={index} />
                ))}
              </ol>
            ) : items.length ? (
              <ol className="rank-list" role="list">
                {items.map((snap, index) => (
                  <li key={snap.id}>
                    <button
                      aria-haspopup="dialog"
                      className="rank-row"
                      onClick={() => onOpen(snap, items)}
                      type="button"
                    >
                      <span aria-hidden="true" className="rank-ordinal">
                        {pad2(index + 1)}
                      </span>
                      <span className="rank-thumb">
                        <SnapMedia plateTitle={false} snap={snap} />
                      </span>
                      <span className="rank-copy">
                        <span className="rank-title">{snap.title}</span>
                        <span className="rank-meta">
                          {snap.theme !== snap.title && `${snap.theme} · `}
                          {formatShortRange(snap.date, snap.endDate)}
                        </span>
                      </span>
                      <span className="rank-value">
                        <span className="visually-hidden">{key === 'score' ? 'Score ' : 'Rank '}</span>
                        {key === 'score' ? formatNumber(snap.score) : formatRank(snap.ranking)}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="empty">
                <p className="empty-title">
                  {key === 'score' ? 'No scores recorded yet.' : 'No ranks recorded yet.'}
                </p>
                <p className="empty-copy">Results will appear here once DreamSnaps carry them.</p>
              </div>
            )}
            {loading ? (
              <div aria-hidden="true" className="chart chart--skeleton" />
            ) : (
              <HistoryChart dreamsnaps={dreamsnaps} metric={key} />
            )}
          </div>
        );
      })}
    </section>
  );
}
