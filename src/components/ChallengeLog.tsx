import {
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { formatNumber, type DreamSnap } from '../data';
import {
  HEAT_COLUMNS,
  TIER_LEGEND,
  heatRows,
  type HeatCell,
  type ScoreTier,
} from '../lib/insights';
import { formatMonthYear, formatRank, formatShortDate, formatShortRange } from '../lib/snaps';
import { Icon } from './Icon';

type Direction = 'left' | 'right' | 'up' | 'down';

const ARROWS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** Edge-based spatial pick (aligned candidates first, then a weighted fallback). */
function pickNeighbour(from: HTMLElement, items: HTMLElement[], direction: Direction): HTMLElement | null {
  const current = from.getBoundingClientRect();
  const tolerance = 2;
  const horizontal = direction === 'left' || direction === 'right';

  const candidates = items
    .filter((element) => element !== from && element.checkVisibility())
    .map((element) => ({ element, rect: element.getBoundingClientRect() }))
    .filter(({ rect }) => {
      if (direction === 'right') return rect.left >= current.right - tolerance;
      if (direction === 'left') return rect.right <= current.left + tolerance;
      if (direction === 'down') return rect.top >= current.bottom - tolerance;
      return rect.bottom <= current.top + tolerance;
    });

  if (!candidates.length) return null;

  const gap = (rect: DOMRect) => {
    if (direction === 'right') return rect.left - current.right;
    if (direction === 'left') return current.left - rect.right;
    if (direction === 'down') return rect.top - current.bottom;
    return current.top - rect.bottom;
  };
  const overlaps = (rect: DOMRect) =>
    horizontal
      ? rect.top < current.bottom && rect.bottom > current.top
      : rect.left < current.right && rect.right > current.left;
  const offset = (rect: DOMRect) =>
    horizontal
      ? Math.abs((rect.top + rect.bottom) / 2 - (current.top + current.bottom) / 2)
      : Math.abs((rect.left + rect.right) / 2 - (current.left + current.right) / 2);

  const aligned = candidates.filter(({ rect }) => overlaps(rect));
  if (aligned.length) {
    return aligned.sort((a, b) => gap(a.rect) - gap(b.rect) || offset(a.rect) - offset(b.rect))[0].element;
  }
  return candidates.sort((a, b) => gap(a.rect) + 2 * offset(a.rect) - (gap(b.rect) + 2 * offset(b.rect)))[0]
    .element;
}

function cellLabel(snap: DreamSnap, tier: ScoreTier): string {
  const score = tier === 'zero' ? 'no score recorded' : `score ${formatNumber(snap.score)}`;
  return `${snap.title}, ${formatShortDate(snap.date)}, ${score}`;
}

type Props = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  onOpen: (snap: DreamSnap) => void;
};

export function ChallengeLog({ dreamsnaps, loading, onOpen }: Props) {
  const uid = useId();
  const gridRef = useRef<HTMLDivElement>(null);
  const [tabStop, setTabStop] = useState<number | null>(null);
  const [shown, setShown] = useState<HeatCell | null>(null);

  const rows = useMemo(() => heatRows(dreamsnaps), [dreamsnaps]);
  const cells = useMemo(() => rows.flatMap((row) => row.cells), [rows]);
  const byId = useMemo(() => new Map(cells.map((cell) => [cell.snap.id, cell])), [cells]);
  const entered = cells.filter((cell) => cell.tier !== 'none');
  const highestId = useMemo(() => {
    const top = entered.reduce<HeatCell | null>(
      (best, cell) => (cell.snap.score > (best?.snap.score ?? 0) ? cell : best),
      null,
    );
    return top?.snap.id ?? null;
  }, [entered]);
  const tabStopId = tabStop ?? entered[entered.length - 1]?.snap.id ?? null;
  const top80 = cells.filter((cell) => cell.tier === 't4').length;
  const since = cells[0] ? formatMonthYear(cells[0].snap.date) : '';

  function cellFromEvent(target: EventTarget | null): HeatCell | null {
    const element = (target as HTMLElement | null)?.closest<HTMLElement>('[data-snap]');
    return element ? (byId.get(Number(element.dataset.snap)) ?? null) : null;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const grid = gridRef.current;
    const from = event.target as HTMLElement;
    if (!grid || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (!from.matches('button[data-cell]')) return;

    const buttons = [...grid.querySelectorAll<HTMLElement>('button[data-cell]')];
    let target: HTMLElement | null = null;

    if (event.key === 'Home') target = buttons[0];
    else if (event.key === 'End') target = buttons[buttons.length - 1];
    else if (ARROWS[event.key]) target = pickNeighbour(from, buttons, ARROWS[event.key]);

    // No candidate in that direction: leave the key alone so the page can scroll.
    if (!target) return;
    event.preventDefault();
    target.focus();
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function onFocus(event: FocusEvent<HTMLDivElement>) {
    const cell = cellFromEvent(event.target);
    if (cell) {
      setTabStop(cell.snap.id);
      setShown(cell);
    }
  }

  function onPointerOver(event: PointerEvent<HTMLDivElement>) {
    const cell = cellFromEvent(event.target);
    if (cell) setShown(cell);
  }

  const summary = loading
    ? 'Loading the challenge log…'
    : cells.length
      ? `${formatNumber(entered.length)} of ${formatNumber(cells.length)} weekly challenges entered since ${since}. ${formatNumber(top80)} scored 80 or higher.`
      : 'No challenges to show yet.';

  return (
    <section aria-labelledby={`${uid}-title`} className="section" id="challenge-log">
      <div className="section__head">
        <h2 className="section__title" id={`${uid}-title`}>
          <Icon name="log" />
          Challenge log
        </h2>
        <p className="section__lede" id={`${uid}-summary`}>
          {summary}
        </p>
      </div>

      <div aria-busy={loading} className="tile tile--static log">
        <ul aria-label="Legend" className="log__legend" role="list">
          {TIER_LEGEND.map((item) => (
            <li key={item.tier}>
              <span aria-hidden="true" className="cell cell--legend" data-tier={item.tier} />
              {item.label}
            </li>
          ))}
          <li>
            <span aria-hidden="true" className="cell cell--legend cell--top" data-tier="t4" />
            Highest score
          </li>
        </ul>

        {loading ? (
          <div aria-hidden="true" className="log__rows">
            {Array.from({ length: 4 }, (_, row) => (
              <div className="log__row" key={row}>
                <span className="log__year skeleton-bar" />
                <div className="log__cells">
                  {Array.from({ length: HEAT_COLUMNS }, (_, col) => (
                    <span className="cell" data-tier="none" key={col} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            aria-describedby={`${uid}-hint`}
            aria-label="Challenge log by year"
            className="log__rows"
            onFocus={onFocus}
            onKeyDown={onKeyDown}
            onPointerOver={onPointerOver}
            onPointerLeave={() => setShown(null)}
            ref={gridRef}
            role="grid"
          >
            {rows.map((row) => {
              const hasEntries = row.cells.some((cell) => cell.tier !== 'none');
              return (
                <div
                  aria-hidden={hasEntries ? undefined : true}
                  className="log__row"
                  key={row.year}
                  role={hasEntries ? 'row' : undefined}
                >
                  <span className="log__year mono" role={hasEntries ? 'rowheader' : undefined}>
                    {row.year}
                  </span>
                  <div className="log__cells">
                    {row.cells.map((cell) => {
                      const style = { '--col': cell.col + 1 } as CSSProperties;
                      if (cell.tier === 'none') {
                        return (
                          <div
                            aria-hidden="true"
                            className="cell"
                            data-snap={cell.snap.id}
                            data-tier="none"
                            key={cell.snap.id}
                            style={style}
                          />
                        );
                      }
                      return (
                        <div
                          className={cell.snap.id === highestId ? 'cell cell--top' : 'cell'}
                          data-snap={cell.snap.id}
                          data-tier={cell.tier}
                          key={cell.snap.id}
                          role="gridcell"
                          style={style}
                        >
                          <button
                            aria-haspopup="dialog"
                            aria-label={cellLabel(cell.snap, cell.tier)}
                            data-cell=""
                            onClick={() => onOpen(cell.snap)}
                            tabIndex={cell.snap.id === tabStopId ? 0 : -1}
                            type="button"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p aria-hidden="true" className="log__readout">
          {shown ? (
            <>
              <span className="log__readout-title">{shown.snap.title}</span>
              <span className="mono">{formatShortRange(shown.snap.date, shown.snap.endDate)}</span>
              <span className="mono">
                {shown.tier === 'none'
                  ? 'Not entered'
                  : `Score ${formatNumber(shown.snap.score)} · Rank ${formatRank(shown.snap.ranking)}`}
              </span>
            </>
          ) : (
            <span>Hover or focus a square for details. Select an entered one to open it.</span>
          )}
        </p>

        <p className="visually-hidden" id={`${uid}-hint`}>
          Entered challenges only. Use the arrow keys to move between them, Home and End to jump to the
          first or last, and Enter to open details.
        </p>

        <div className="visually-hidden">
          <table>
            <caption>Challenge log summary by year</caption>
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">Challenges</th>
                <th scope="col">Entered</th>
                <th scope="col">Score 80 or higher</th>
                <th scope="col">60 to 79</th>
                <th scope="col">40 to 59</th>
                <th scope="col">Under 40</th>
                <th scope="col">No score recorded</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const count = (tier: ScoreTier) => row.cells.filter((cell) => cell.tier === tier).length;
                return (
                  <tr key={row.year}>
                    <th scope="row">{row.year}</th>
                    <td>{row.cells.length}</td>
                    <td>{row.cells.length - count('none')}</td>
                    <td>{count('t4')}</td>
                    <td>{count('t3')}</td>
                    <td>{count('t2')}</td>
                    <td>{count('t1')}</td>
                    <td>{count('zero')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
