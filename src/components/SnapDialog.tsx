import { useEffect, type CSSProperties, type RefObject } from 'react';
import { formatDateRange, formatNumber, getImageUrl, type DreamSnap } from '../data';
import { logRankRatio, type Metrics } from '../lib/insights';
import { formatRank, hasRealImage, snapAlt } from '../lib/snaps';
import { Icon, type IconName } from './Icon';
import { NoImagePlate } from './Picture';

/* Exit animation for top-layer elements needs `overlay` + discrete `display` transitions.
   Where they are missing (Firefox, Safari) we hold the dialog open with [data-closing] until the transition ends. */
let displayTransitionSupport: boolean | undefined;

function canTransitionDisplay(): boolean {
  if (displayTransitionSupport !== undefined) return displayTransitionSupport;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) return false;

  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  displayTransitionSupport = getComputedStyle(probe).display === 'block';
  probe.remove();
  return displayTransitionSupport;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

async function closeTopLayer(dialog: HTMLDialogElement) {
  if (!dialog.open) return;

  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((animation) => animation.finished)),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }

  dialog.close();
}

type StatProps = {
  hue: 'blue' | 'violet' | 'teal';
  icon: IconName;
  label: string;
  value: string;
  ratio: number;
  caption: string;
};

function InspectStat({ hue, icon, label, value, ratio, caption }: StatProps) {
  return (
    <div className={`istat istat--${hue}`}>
      <dt className="istat__label">
        <Icon name={icon} />
        {label}
      </dt>
      <dd className="istat__value num">{value}</dd>
      <dd aria-hidden="true" className="istat__bar">
        <span style={{ '--fill': Math.min(1, Math.max(0, ratio)) } as CSSProperties} />
      </dd>
      <dd className="istat__caption">{caption}</dd>
    </div>
  );
}

type Props = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  snap: DreamSnap | null;
  metrics: Metrics;
};

/** "Inspect card": native modal <dialog> with stat blocks and tags. */
export function SnapDialog({ dialogRef, snap, metrics }: Props) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const outside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (event: PointerEvent) => {
      pressedOutside = outside(event);
    };
    const onUp = (event: PointerEvent) => {
      if (pressedOutside && outside(event)) void closeTopLayer(dialog);
      pressedOutside = false;
    };
    const onCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        void closeTopLayer(dialog);
      }
    };

    // Light dismiss: closedby="any" does it natively; this covers browsers without it.
    const needsFallback = !('closedBy' in HTMLDialogElement.prototype);
    if (needsFallback) {
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
    }
    dialog.addEventListener('cancel', onCancel);

    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
      dialog.removeEventListener('cancel', onCancel);
    };
  }, [dialogRef]);

  const scoreScale = Math.max(100, metrics.highestScore);

  return (
    <dialog
      aria-labelledby="inspect-title"
      className="inspect"
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {snap && (
        <article className="inspect__card">
          <button
            aria-label="Close details"
            className="inspect__close"
            onClick={() => dialogRef.current && void closeTopLayer(dialogRef.current)}
            type="button"
          >
            <Icon name="close" />
          </button>

          <div className="inspect__media" key={snap.id}>
            {hasRealImage(snap) ? (
              <img alt={snapAlt(snap)} decoding="async" height={1080} src={getImageUrl(snap.image)} width={1920} />
            ) : (
              <NoImagePlate snap={snap} />
            )}
          </div>

          <div className="inspect__body">
            <header className="inspect__head">
              {snap.theme !== snap.title && <p className="eyebrow inspect__theme">{snap.theme}</p>}
              <h2 className="inspect__title" id="inspect-title">
                {snap.title}
              </h2>
              <p className="inspect__date mono">{formatDateRange(snap.date, snap.endDate)}</p>
            </header>

            {snap.description && <p className="inspect__desc">{snap.description}</p>}

            <dl className="inspect__stats">
              <InspectStat
                caption={`of ${formatNumber(scoreScale)}`}
                hue="blue"
                icon="bolt"
                label="Score"
                ratio={snap.score / scoreScale}
                value={formatNumber(snap.score)}
              />
              <InspectStat
                caption={snap.ranking > 0 ? 'vs. your ranked snaps' : 'Not ranked'}
                hue="violet"
                icon="medal"
                label="Rank"
                ratio={snap.ranking > 0 ? logRankRatio(snap.ranking, metrics.bestRank, metrics.worstRank) : 0}
                value={formatRank(snap.ranking)}
              />
              <InspectStat
                caption={metrics.maxMoonstones > 0 ? `Top reward ${formatNumber(metrics.maxMoonstones)}` : 'Moonstones'}
                hue="teal"
                icon="gem"
                label="Moonstones"
                ratio={metrics.maxMoonstones > 0 ? snap.rewards.moonstones / metrics.maxMoonstones : 0}
                value={formatNumber(snap.rewards.moonstones)}
              />
            </dl>

            {snap.mandatoryTags.length > 0 && (
              <div className="tags">
                <h3 className="tags__title">Required tags</h3>
                <ul className="tags__list" role="list">
                  {snap.mandatoryTags.map((tag) => (
                    <li className="badge badge--solid" key={tag}>
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {snap.bonusTags.length > 0 && (
              <div className="tags">
                <h3 className="tags__title">Bonus tags</h3>
                <ul className="tags__list" role="list">
                  {snap.bonusTags.map((tag) => (
                    <li className="badge badge--outline" key={tag}>
                      <Icon name="star" />
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>
      )}
    </dialog>
  );
}
