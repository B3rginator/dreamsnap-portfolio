import { useEffect, useId, useRef } from 'react';
import { formatDateRange, formatNumber, type DreamSnap } from '../data';
import { formatRank, showsTheme } from '../lib/format';
import { cssVars } from '../lib/shapes';
import { addLightDismissFallback, closeTopLayer } from '../lib/topLayer';
import { Icon, type IconName } from './Icon';
import { SnapPhoto } from './SnapPhoto';

type SnapDialogProps = {
  snap: DreamSnap | null;
  open: boolean;
  onClose: () => void;
};

const LIGHT_DISMISS = { closedby: 'any' } as Record<string, string>;

function BigStamp({ label, value, icon }: { label: string; value: string; icon: IconName }) {
  return (
    <div className="big-stamp">
      <dt>
        <Icon name={icon} />
        {label}
      </dt>
      <dd className="num">{value}</dd>
    </div>
  );
}

function TagGroup({ heading, tags, kind }: { heading: string; tags: string[]; kind: 'required' | 'bonus' }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <section className="tag-group">
      <h2 className="tag-heading hand">{heading}</h2>
      <ul className="washi-list" role="list">
        {tags.map((tag, index) => (
          <li className={`washi washi--${kind}`} key={`${tag}-${index}`}>
            <Icon name={kind === 'required' ? 'check' : 'plus'} />
            {tag}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The detail view: a native modal dialog laid out as an open book. */
export function SnapDialog({ snap, open, onClose }: SnapDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && open && !dialog.open) {
      dialog.showModal();
    }
  }, [open, snap]);

  useEffect(() => {
    const dialog = ref.current;
    return dialog ? addLightDismissFallback(dialog) : undefined;
  }, []);

  return (
    <dialog
      aria-labelledby={titleId}
      className="spread-dialog"
      onCancel={(event) => {
        event.preventDefault();
        void closeTopLayer(event.currentTarget);
      }}
      onClose={onClose}
      ref={ref}
      {...LIGHT_DISMISS}
    >
      {snap && (
        <div className="spread">
          <div className="close-rail">
            <button
              aria-label="Close details"
              className="close-sticker"
              onClick={() => ref.current && void closeTopLayer(ref.current)}
              type="button"
            >
              <Icon name="close" />
            </button>
          </div>

          <div className="leaf leaf--left on-paper">
            <div className="polaroid dialog-polaroid" style={cssVars({ '--tilt': '-2deg' })}>
              <span aria-hidden="true" className="tape tape--butter dialog-tape-a" />
              <span aria-hidden="true" className="tape tape--sky dialog-tape-b" />
              <SnapPhoto key={snap.id} priority snap={snap} />
              <p aria-hidden="true" className="polaroid-caption dialog-caption hand">
                {snap.title}
              </p>
            </div>
          </div>

          <article className="leaf leaf--right on-paper">
            {showsTheme(snap) && <p className="note-eyebrow">{snap.theme}</p>}
            <h1 className="note-title hand" id={titleId}>
              {snap.title}
            </h1>
            <p className="note-date">{formatDateRange(snap.date, snap.endDate)}</p>
            <dl className="stamp-row">
              <BigStamp icon="star" label="Score" value={formatNumber(snap.score)} />
              <BigStamp icon="rosette" label="Rank" value={formatRank(snap.ranking)} />
              <BigStamp icon="gem" label="Moonstones" value={formatNumber(snap.rewards.moonstones)} />
            </dl>
            {snap.description && <p className="note-body">{snap.description}</p>}
            <TagGroup heading="Required tags" kind="required" tags={snap.mandatoryTags} />
            <TagGroup heading="Bonus tags" kind="bonus" tags={snap.bonusTags} />
          </article>
        </div>
      )}
    </dialog>
  );
}
