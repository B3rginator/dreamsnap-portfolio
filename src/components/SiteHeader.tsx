import { useEffect, useRef } from 'react';
import { Icon, type IconName } from './Icon';
import { ThemeToggle } from './ThemeToggle';

export const NAV_ITEMS: readonly { id: string; label: string; icon: IconName }[] = [
  { id: 'cover', label: 'Cover', icon: 'book' },
  { id: 'album', label: 'Album', icon: 'photo' },
  { id: 'shelf', label: 'Trophy Shelf', icon: 'trophy' },
];

type SiteHeaderProps = {
  activeId: string;
  scheme: 'light' | 'dark';
  onToggleTheme: () => void;
};

/** Bookmark tabs hanging from the top edge; the current section's tab pokes out furthest. */
export function SiteHeader({ activeId, scheme, onToggleTheme }: SiteHeaderProps) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !current || list.scrollWidth <= list.clientWidth) {
      return;
    }
    const left = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
    list.scrollTo({
      left,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [activeId]);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <nav aria-label="Main" className="bookmarks">
          <ul className="bookmark-list" ref={listRef} role="list">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  aria-current={activeId === item.id ? 'true' : undefined}
                  className="bookmark"
                  href={`#${item.id}`}
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle onToggle={onToggleTheme} scheme={scheme} />
      </div>
    </header>
  );
}
