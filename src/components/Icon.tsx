import type { ReactNode } from 'react';

export type IconName =
  | 'bolt'
  | 'medal'
  | 'gem'
  | 'trophy'
  | 'camera'
  | 'star'
  | 'overview'
  | 'log'
  | 'library'
  | 'podium'
  | 'search'
  | 'close'
  | 'chevron'
  | 'updown'
  | 'arrow-up'
  | 'sun'
  | 'moon'
  | 'auto'
  | 'view-grid'
  | 'view-table'
  | 'info'
  | 'alert'
  | 'open'
  | 'plus';

/* Hand-drawn 24×24 line icons. Stroke width, caps and joins come from .icon in base.css. */
const SHAPES: Record<IconName, ReactNode> = {
  bolt: <path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12l1-8Z" />,
  medal: (
    <>
      <circle cx="12" cy="9" r="5.5" />
      <path d="m8.6 13.6-1.9 8.4L12 19l5.3 3-1.9-8.4" />
    </>
  ),
  gem: (
    <>
      <path d="M6.5 3h11L22 9l-10 12L2 9l4.5-6Z" />
      <path d="M2 9h20M8.8 3 7.5 9 12 21l4.5-12-1.3-6" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v2.5A3.5 3.5 0 0 0 7.5 12M17 6h3v2.5a3.5 3.5 0 0 1-3.5 3.5" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" />,
  overview: (
    <>
      <rect x="3" y="3" width="8" height="10" rx="2" />
      <rect x="13" y="3" width="8" height="6" rx="2" />
      <rect x="13" y="11" width="8" height="10" rx="2" />
      <rect x="3" y="15" width="8" height="6" rx="2" />
    </>
  ),
  log: (
    <>
      <rect x="3" y="3" width="4.5" height="4.5" rx="1" />
      <rect x="9.75" y="3" width="4.5" height="4.5" rx="1" />
      <rect x="16.5" y="3" width="4.5" height="4.5" rx="1" />
      <rect x="3" y="9.75" width="4.5" height="4.5" rx="1" />
      <rect x="9.75" y="9.75" width="4.5" height="4.5" rx="1" />
      <rect x="16.5" y="9.75" width="4.5" height="4.5" rx="1" />
      <rect x="3" y="16.5" width="4.5" height="4.5" rx="1" />
      <rect x="9.75" y="16.5" width="4.5" height="4.5" rx="1" />
    </>
  ),
  library: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="8.5" cy="9.5" r="1.6" />
      <path d="m21 16-5-5-8 9" />
    </>
  ),
  podium: (
    <>
      <rect x="8.5" y="4" width="7" height="17" rx="1.2" />
      <rect x="2.5" y="11" width="6" height="10" rx="1.2" />
      <rect x="15.5" y="14" width="6" height="7" rx="1.2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  chevron: <path d="m6 9.5 6 6 6-6" />,
  updown: <path d="m8 9 4-4 4 4M8 15l4 4 4-4" />,
  'arrow-up': <path d="M12 19V5m-6 6 6-6 6 6" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />,
  auto: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" />
    </>
  ),
  'view-grid': (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  'view-table': (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M3 9.5h18M3 14.5h18M9 9.5V20" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6v.2" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 2.8 19.5h18.4L12 3.5Z" />
      <path d="M12 10v4.5M12 17.2v.2" />
    </>
  ),
  open: <path d="M7 17 17 7M8.5 7H17v8.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
};

/** Rendered once; every <Icon> references a symbol from it. */
export function IconSprite() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      height="0"
      style={{ position: 'absolute' }}
      width="0"
    >
      <defs>
        {(Object.keys(SHAPES) as IconName[]).map((name) => (
          <symbol id={`ab-${name}`} key={name} viewBox="0 0 24 24">
            {SHAPES[name]}
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" className={className ? `icon ${className}` : 'icon'} focusable="false">
      <use href={`#ab-${name}`} />
    </svg>
  );
}

/** Gem mark for the logo: solid, so it reads at small sizes. */
export function BrandMark() {
  return (
    <svg aria-hidden="true" className="brand__mark" focusable="false" viewBox="0 0 40 40">
      <rect className="brand__tile" height="40" rx="11" width="40" />
      <path className="brand__gem" d="M12 11h16l6 8-14 15L6 19l6-8Z" />
      <path className="brand__facet" d="M6 19h28M15.5 11 13 19l7 15 7-15-2.5-8" />
    </svg>
  );
}
