import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { DreamSnap } from '../data';
import { getHighscoreItems, type HighscoreKey } from '../lib/metrics';
import { Squiggle } from './Doodles';
import { EmptyState } from './EmptyState';
import { HistoryChart } from './HistoryChart';
import { Icon, type IconName } from './Icon';
import { Podium } from './Podium';
import { RuledList } from './RuledList';

const TABS: readonly { key: HighscoreKey; label: string; icon: IconName }[] = [
  { key: 'score', label: 'Highest score', icon: 'star' },
  { key: 'ranking', label: 'Best rank', icon: 'rosette' },
];

type TrophyShelfProps = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  loadError: string;
  onOpen: (snap: DreamSnap) => void;
};

/** High scores: sticker tabs, a podium on a wooden shelf, a ruled list and the history chart. */
export function TrophyShelf({ dreamsnaps, loading, loadError, onOpen }: TrophyShelfProps) {
  const uid = useId();
  const [metric, setMetric] = useState<HighscoreKey>('score');
  const tabRefs = useRef<Partial<Record<HighscoreKey, HTMLButtonElement | null>>>({});

  const items = useMemo(() => getHighscoreItems(dreamsnaps, metric), [dreamsnaps, metric]);
  const podium = items.slice(0, 3);
  const rest = items.slice(3);
  const ready = !loading && !loadError;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const current = TABS.findIndex((tab) => tab.key === metric);
    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TABS.length - 1;
    else return;

    event.preventDefault();
    setMetric(TABS[next].key);
    tabRefs.current[TABS[next].key]?.focus();
  }

  return (
    <section aria-labelledby="shelf-title" className="section shelf" id="shelf">
      <div className="page">
        <header className="section-head">
          <h2 className="section-title" id="shelf-title">
            Trophy Shelf
            <Squiggle />
          </h2>
          <p className="section-note hand">{ready && items.length > 0 ? `top ${items.length}` : ''}</p>
        </header>

        <div
          aria-label="Choose a high score ranking"
          className="shelf-tabs"
          onKeyDown={onKeyDown}
          role="tablist"
        >
          {TABS.map((tab) => (
            <button
              aria-selected={metric === tab.key}
              className="shelf-tab"
              id={`${uid}-tab-${tab.key}`}
              key={tab.key}
              onClick={() => setMetric(tab.key)}
              ref={(element) => {
                tabRefs.current[tab.key] = element;
              }}
              role="tab"
              tabIndex={metric === tab.key ? 0 : -1}
              type="button"
            >
              <Icon name={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>

        <div aria-labelledby={`${uid}-tab-${metric}`} className="shelf-panel" role="tabpanel">
          {items.length > 0 ? (
            <div className={rest.length > 0 ? 'shelf-layout has-list' : 'shelf-layout'}>
              <Podium metric={metric} onOpen={onOpen} snaps={podium} />
              {rest.length > 0 && (
                <RuledList firstPlace={4} metric={metric} onOpen={onOpen} snaps={rest} />
              )}
            </div>
          ) : (
            ready && <EmptyState />
          )}
          <HistoryChart dreamsnaps={dreamsnaps} metric={metric} />
        </div>
      </div>
    </section>
  );
}
