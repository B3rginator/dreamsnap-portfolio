import type { ReactNode } from 'react';

export type IconName =
  | 'sun'
  | 'moon'
  | 'close'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'arrow-down'
  | 'arrow-up'
  | 'spark';

const shapes: Record<IconName, ReactNode> = {
  sun: (
    <>
      <circle cx="12" cy="12" r="3.75" />
      <path d="M12 2.5V5M12 19v2.5M2.5 12H5m14 0h2.5M5.28 5.28l1.77 1.77m9.9 9.9 1.77 1.77M5.28 18.72l1.77-1.77m9.9-9.9 1.77-1.77" />
    </>
  ),
  moon: <path d="M20.5 13.6A8.5 8.5 0 1 1 10.4 3.5a6.7 6.7 0 0 0 10.1 10.1Z" />,
  close: <path d="M5 5l14 14M19 5 5 19" />,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-left': <path d="m15 5-7 7 7 7" />,
  'chevron-right': <path d="m9 5 7 7-7 7" />,
  'arrow-down': <path d="M12 4v16m-6-6 6 6 6-6" />,
  'arrow-up': <path d="M12 20V4m-6 6 6-6 6 6" />,
  spark: (
    <path d="M12 3c.8 5.2 3.8 8.2 9 9-5.2.8-8.2 3.8-9 9-.8-5.2-3.8-8.2-9-9 5.2-.8 8.2-3.8 9-9Z" />
  ),
};

/** Hand-drawn 24px line icon; decorative, so always hidden from assistive tech. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className ? `icon ${className}` : 'icon'}
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="square"
      strokeLinejoin="miter"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      {shapes[name]}
    </svg>
  );
}
