import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { formatDateRange, formatNumber, type DreamSnap } from '../data';
import { formatRank, pad2, snapAlt } from '../lib/format';
import { closeTopLayer } from '../lib/topLayer';
import { Icon } from './Icon';
import { SnapMedia } from './SnapMedia';

export type LightboxState = { items: DreamSnap[]; index: number; open: boolean } | null;

type LightboxProps = {
  state: LightboxState;
  onNavigate: (index: number) => void;
  onClosed: () => void;
  onExited: () => void;
};

// `closedby` is newer than the React types; Esc and the back gesture close the dialog without it.
const lightDismiss = { closedby: 'any' } as object;

function TagGroup({ title, tags }: { title: string; tags: string[] }) {
  if (!tags.length) {
    return null;
  }

  return (
    <section className="lb-tags">
      <h2 className="eyebrow">{title}</h2>
      <ul role="list">
        {tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </section>
  );
}

/** Full-viewport viewer on a native modal <dialog>: arrows/keys/swipe move through the list it was opened from. */
export function Lightbox({ state, onNavigate, onClosed, onExited }: LightboxProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [note, setNote] = useState<{ index: number; text: string } | null>(null);
  const open = state?.open ?? false;
  const snap = state ? state.items[state.index] : null;
  const total = state?.items.length ?? 0;
  const index = state?.index ?? 0;
  const announcement = note && note.index === index ? note.text : '';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && open && !dialog.open) {
      dialog.showModal();
    }
  }, [open]);

  function requestClose() {
    if (dialogRef.current) {
      void closeTopLayer(dialogRef.current);
    }
  }

  // Keep the content on screen until the exit transition has finished.
  function handleClose() {
    onClosed();
    const animations = dialogRef.current?.getAnimations({ subtree: true }) ?? [];
    if (animations.length === 0) {
      onExited();
      return;
    }
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(onExited);
  }

  function go(delta: number) {
    if (!state) {
      return;
    }
    const next = state.index + delta;
    if (next < 0 || next >= state.items.length) {
      return;
    }
    onNavigate(next);
    setNote({ index: next, text: `Frame ${next + 1} of ${state.items.length}: ${state.items[next].title}` });
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      go(-1);
    } else if (event.key === 'ArrowRight') {
      go(1);
    }
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || event.pointerType === 'mouse') {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      go(dx < 0 ? 1 : -1);
    }
  }

  return (
    <dialog
      aria-labelledby={titleId}
      className="lightbox"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={handleClose}
      onKeyDown={onKeyDown}
      ref={dialogRef}
      {...lightDismiss}
    >
      {snap && (
        <div className="lb-frame">
          <header className="lb-bar">
            {total > 1 ? (
              <p className="lb-count">
                <span className="visually-hidden">Frame </span>
                {pad2(index + 1)}
                <span aria-hidden="true"> / </span>
                <span className="visually-hidden"> of </span>
                {pad2(total)}
              </p>
            ) : (
              <span />
            )}
            <button className="lb-close ulink" onClick={requestClose} type="button">
              <span className="lb-close-label">Close</span>
              <Icon name="close" />
            </button>
          </header>

          <div
            className="lb-stage"
            onClick={(event) => {
              if (event.target === event.currentTarget || event.target === event.currentTarget.firstChild) {
                requestClose();
              }
            }}
            onPointerCancel={() => {
              swipeStart.current = null;
            }}
            onPointerDown={(event) => {
              swipeStart.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={onPointerUp}
          >
            <figure className="lb-figure">
              <SnapMedia alt={snapAlt(snap)} key={snap.id} snap={snap} />
            </figure>
            {total > 1 && (
              <>
                <button
                  aria-disabled={index === 0}
                  className="lb-nav lb-prev"
                  onClick={() => go(-1)}
                  type="button"
                >
                  <span className="visually-hidden">Previous frame</span>
                  <Icon name="chevron-left" />
                </button>
                <button
                  aria-disabled={index === total - 1}
                  className="lb-nav lb-next"
                  onClick={() => go(1)}
                  type="button"
                >
                  <span className="visually-hidden">Next frame</span>
                  <Icon name="chevron-right" />
                </button>
              </>
            )}
          </div>

          <article className="lb-caption">
            {snap.theme !== snap.title && <p className="eyebrow eyebrow--accent">{snap.theme}</p>}
            <h1 className="lb-title" id={titleId}>
              {snap.title}
            </h1>
            <p className="eyebrow lb-date">{formatDateRange(snap.date, snap.endDate)}</p>
            {snap.description && <p className="lb-description">{snap.description}</p>}
            <dl className="lb-stats">
              <div>
                <dt className="eyebrow">Score</dt>
                <dd>{formatNumber(snap.score)}</dd>
              </div>
              <div>
                <dt className="eyebrow">Rank</dt>
                <dd>{formatRank(snap.ranking)}</dd>
              </div>
              <div>
                <dt className="eyebrow">Moonstones</dt>
                <dd>{formatNumber(snap.rewards.moonstones)}</dd>
              </div>
            </dl>
            <TagGroup tags={snap.mandatoryTags} title="Required tags" />
            <TagGroup tags={snap.bonusTags} title="Bonus tags" />
          </article>

          <p className="visually-hidden" role="status">
            {announcement}
          </p>
        </div>
      )}
    </dialog>
  );
}
