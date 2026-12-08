import { useRef } from 'react';
import { useScrollSpy } from '../hooks/useScrollSpy';
import type { ResolvedTheme, ThemePref } from '../hooks/useTheme';
import { BrandMark, Icon, type IconName } from './Icon';
import { ThemeControl } from './ThemeControl';

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: '#overview', label: 'Overview', icon: 'overview' },
  { href: '#challenge-log', label: 'Challenge log', icon: 'log' },
  { href: '#library', label: 'Library', icon: 'library' },
  { href: '#leaderboard', label: 'Leaderboard', icon: 'podium' },
];

const KEY: { label: string; icon: IconName; hue: string }[] = [
  { label: 'Score', icon: 'bolt', hue: 'blue' },
  { label: 'Rank', icon: 'medal', hue: 'violet' },
  { label: 'Moonstones', icon: 'gem', hue: 'teal' },
  { label: 'Top score', icon: 'trophy', hue: 'amber' },
  { label: 'Entries', icon: 'camera', hue: 'pink' },
];

type Props = {
  pref: ThemePref;
  systemTheme: ResolvedTheme;
  onChooseTheme: (pref: ThemePref) => void;
};

/** One header element: a fixed sidebar on desktop, a sticky app bar below that. */
export function SiteHeader({ pref, systemTheme, onChooseTheme }: Props) {
  const navRef = useRef<HTMLElement>(null);
  useScrollSpy(navRef);

  return (
    <header className="chrome">
      <a className="brand" href="#overview">
        <BrandMark />
        <span className="brand__name">DreamSnaps</span>
      </a>

      <nav aria-label="Sections" className="chrome__nav" ref={navRef}>
        <ul>
          {NAV.map((item) => (
            <li key={item.href}>
              <a className="navlink" href={item.href}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="chrome__key">
        <p className="eyebrow">Colour key</p>
        <ul>
          {KEY.map((item) => (
            <li key={item.label}>
              <span className={`keychip keychip--${item.hue}`}>
                <Icon name={item.icon} />
              </span>
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="chrome__theme">
        <ThemeControl onChoose={onChooseTheme} pref={pref} systemTheme={systemTheme} />
      </div>
    </header>
  );
}
