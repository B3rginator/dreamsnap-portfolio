import { cssVars, scallopPath } from '../lib/shapes';
import { Icon, type IconName } from './Icon';

const DIE_CUT = scallopPath(60, 60, 57, 14);
const FACE = scallopPath(60, 60, 51, 14);

export type StickerTone = 'butter' | 'mint' | 'rose' | 'sky';

type StickerBadgeProps = {
  label: string;
  value: string;
  icon: IconName;
  tone: StickerTone;
  tilt: number;
};

/** Scalloped, die-cut sticker holding one overview number. */
export function StickerBadge({ label, value, icon, tone, tilt }: StickerBadgeProps) {
  return (
    <li
      className={`sticker sticker--${tone}`}
      style={cssVars({ '--tilt': `${tilt}deg`, '--chars': Math.max(value.length, 3) })}
    >
      <svg aria-hidden="true" className="sticker-shape" focusable="false" viewBox="0 0 120 120">
        <path className="sticker-die" d={DIE_CUT} />
        <path className="sticker-face" d={FACE} />
        <circle className="sticker-stitch" cx="60" cy="60" r="43" />
      </svg>
      <span className="sticker-body">
        <Icon className="sticker-icon" name={icon} />
        <span className="sticker-value num">{value}</span>
        <span className="sticker-label">{label}</span>
      </span>
    </li>
  );
}
