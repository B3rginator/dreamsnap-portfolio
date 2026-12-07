import { Icon } from './Icon';

type ThemeToggleProps = {
  scheme: 'light' | 'dark';
  onToggle: () => void;
};

/** Round sun/moon sticker that flips to the opposite of the theme currently on screen. */
export function ThemeToggle({ scheme, onToggle }: ThemeToggleProps) {
  const next = scheme === 'dark' ? 'light' : 'dark';

  return (
    <button
      className="theme-sticker"
      data-scheme={scheme}
      onClick={onToggle}
      title={`Switch to ${next} theme`}
      type="button"
    >
      <span aria-hidden="true" className="theme-sticker-face" key={scheme}>
        <Icon name={scheme === 'dark' ? 'moon' : 'sun'} />
      </span>
      <span className="visually-hidden">Switch to {next} theme</span>
    </button>
  );
}
