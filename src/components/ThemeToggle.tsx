import type { Scheme } from '../hooks/useTheme';
import { Icon } from './Icon';

/** Icon button naming the action ("Switch to dark theme"); the icon shows where it leads. */
export function ThemeToggle({ scheme, onToggle }: { scheme: Scheme; onToggle: () => void }) {
  const next = scheme === 'dark' ? 'light' : 'dark';

  return (
    <button className="theme-toggle" data-scheme={scheme} onClick={onToggle} type="button">
      <span className="visually-hidden">Switch to {next} theme</span>
      <Icon className="theme-toggle-sun" name="sun" />
      <Icon className="theme-toggle-moon" name="moon" />
    </button>
  );
}
