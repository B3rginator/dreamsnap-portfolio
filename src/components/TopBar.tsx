import { useRef } from 'react';
import { useScrollSpy } from '../hooks/useScrollSpy';
import type { Scheme } from '../hooks/useTheme';
import { ThemeToggle } from './ThemeToggle';

const SECTIONS = [
  { id: 'featured', label: 'Featured' },
  { id: 'collection', label: 'Collection' },
  { id: 'hall-of-fame', label: 'Hall of Fame' },
];

const SECTION_IDS = SECTIONS.map((section) => section.id);

export function TopBar({ scheme, onToggleTheme }: { scheme: Scheme; onToggleTheme: () => void }) {
  const navRef = useRef<HTMLElement>(null);
  const activeId = useScrollSpy(navRef, SECTION_IDS);

  return (
    <header className="topbar">
      <h1 className="wordmark">
        <a href="#featured">DreamSnaps</a>
      </h1>
      <nav
        aria-label="Sections"
        className="site-nav"
        id="site-nav"
        onClick={(event) => {
          if ((event.target as Element).closest('a')) {
            event.currentTarget.hidePopover?.();
          }
        }}
        popover="auto"
        ref={navRef}
      >
        <ul>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a
                aria-current={activeId === id ? 'true' : undefined}
                className="ulink"
                href={`#${id}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="topbar-actions">
        <button className="ulink menu-button" popoverTarget="site-nav" type="button">
          Menu
        </button>
        <ThemeToggle onToggle={onToggleTheme} scheme={scheme} />
      </div>
    </header>
  );
}
