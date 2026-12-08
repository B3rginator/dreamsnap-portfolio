import { scallopPath } from '../lib/shapes';

const PLACES = {
  1: { fill: 'var(--gold)', ribbon: '#c99a2b', label: '1st place' },
  2: { fill: 'var(--silver)', ribbon: '#8e96a3', label: '2nd place' },
  3: { fill: 'var(--bronze)', ribbon: '#a8683a', label: '3rd place' },
} as const;

const EDGE = scallopPath(36, 36, 33, 14);
const FACE = scallopPath(36, 36, 29, 14);

export type Place = keyof typeof PLACES;

export function placeLabel(place: Place): string {
  return PLACES[place].label;
}

/** Rosette with two ribbon tails; the numeral (not the colour) says which place it is. */
export function Rosette({ place }: { place: Place }) {
  const { fill, ribbon } = PLACES[place];

  return (
    <svg aria-hidden="true" className="rosette" focusable="false" viewBox="0 0 72 96">
      <path d="M22 54 14 92l14-8 8 8 2-38Z" fill={ribbon} />
      <path d="M50 54 58 92l-14-8-8 8-2-38Z" fill={ribbon} opacity="0.92" />
      <path className="rosette-edge" d={EDGE} />
      <path d={FACE} fill={fill} />
      <circle className="rosette-ring" cx="36" cy="36" r="22" />
      <text className="rosette-num" textAnchor="middle" x="36" y="46">
        {place}
      </text>
    </svg>
  );
}
