import type { ReactNode } from 'react';

export type IconName =
  | 'alert'
  | 'arrow-right'
  | 'arrow-up'
  | 'book'
  | 'check'
  | 'chevron'
  | 'close'
  | 'gem'
  | 'moon'
  | 'photo'
  | 'plus'
  | 'rosette'
  | 'search'
  | 'sparkle'
  | 'star'
  | 'sun'
  | 'trophy';

const PATHS: Record<IconName, ReactNode> = {
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.4v5.6M12 16.4v.1" />
    </>
  ),
  'arrow-right': <path d="M4 12.2h15.5M13.4 6.2l6.1 6-6.1 6" />,
  'arrow-up': <path d="M12 19.5V4M6 10.2 12 4l6 6.2" />,
  book: <path d="M12 6.6C10 5 7 4.5 3.8 5v13.6c3.2-.5 6.2 0 8.2 1.6 2-1.6 5-2.1 8.2-1.6V5c-3.2-.5-6.2 0-8.2 1.6ZM12 6.6v13.6" />,
  check: <path d="m5 12.8 4.4 4.4L19 7.4" />,
  chevron: <path d="m6 9.5 6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  gem: (
    <>
      <path d="M7.2 4h9.6l3.7 5.2L12 20 3.5 9.2 7.2 4Z" />
      <path d="M3.5 9.2h17M9.7 4 8.4 9.2 12 20l3.6-10.8L14.3 4" />
    </>
  ),
  moon: (
    <>
      <path d="M20 14.4A8.4 8.4 0 0 1 9.6 4 8.4 8.4 0 1 0 20 14.4Z" />
      <path d="M17.6 3.6v2.8M16.2 5h2.8" />
    </>
  ),
  photo: (
    <>
      <rect x="4.2" y="3.4" width="15.6" height="17.2" rx="1.6" />
      <rect x="6.9" y="6.1" width="10.2" height="8.4" rx="0.6" />
      <path d="M8.5 18h7" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  rosette: (
    <>
      <circle cx="12" cy="9" r="5.2" />
      <path d="M8.6 13.3 7 21l5-2.6 5 2.6-1.6-7.7" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.6 15.6 5 5" />
    </>
  ),
  sparkle: <path d="M12 2.8c.5 4.8 2.4 7.4 9.2 9.2-6.8 1.8-8.7 4.4-9.2 9.2-.5-4.8-2.4-7.4-9.2-9.2 6.8-1.8 8.7-4.4 9.2-9.2Z" />,
  star: <path d="M12 3.4l2.55 5.35 5.85.78-4.28 4.08 1.07 5.83L12 16.54 6.81 19.44l1.07-5.83L3.6 9.53l5.85-.78L12 3.4Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
    </>
  ),
  trophy: <path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 7H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4" />,
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className ? `icon ${className}` : 'icon'}
      focusable="false"
      viewBox="0 0 24 24"
    >
      {PATHS[name]}
    </svg>
  );
}
