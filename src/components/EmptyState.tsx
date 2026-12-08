import type { CSSProperties } from 'react';
import { HUES } from '../lib/snaps';

type Props = {
  title: string;
  text: string;
  hint?: string;
  action?: { label: string; onClick: () => void };
};

/** Block-tile illustration + a friendly line. Used for "no results" and "no data". */
export function EmptyState({ title, text, hint, action }: Props) {
  return (
    <div className="empty">
      <div aria-hidden="true" className="empty__blocks">
        {HUES.map((hue, index) => (
          <span className={`empty__block empty__block--${hue}`} key={hue} style={{ '--n': index } as CSSProperties} />
        ))}
        <span className="empty__block empty__block--ghost" />
      </div>
      <h3 className="empty__title">{title}</h3>
      <p>{text}</p>
      {hint && <p className="empty__hint">{hint}</p>}
      {action && (
        <button className="btn" onClick={action.onClick} type="button">
          {action.label}
        </button>
      )}
    </div>
  );
}
