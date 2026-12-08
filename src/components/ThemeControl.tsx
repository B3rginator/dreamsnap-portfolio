import { useId, type CSSProperties } from 'react';
import type { ResolvedTheme, ThemePref } from '../hooks/useTheme';
import { Icon, type IconName } from './Icon';

const OPTIONS: { value: ThemePref; label: string; icon: IconName }[] = [
  { value: 'auto', label: 'Auto', icon: 'auto' },
  { value: 'light', label: 'Light', icon: 'sun' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

type Props = {
  pref: ThemePref;
  systemTheme: ResolvedTheme;
  onChoose: (pref: ThemePref) => void;
};

/** Settings-style three-state theme control: Auto (follow the system) / Light / Dark. */
export function ThemeControl({ pref, systemTheme, onChoose }: Props) {
  const index = OPTIONS.findIndex((option) => option.value === pref);
  const hintId = useId();

  return (
    <fieldset className="theme">
      <legend className="theme__legend eyebrow">Theme</legend>
      <div className="seg seg--theme" style={{ '--n': 3, '--i': index } as CSSProperties}>
        {OPTIONS.map((option) => (
          <label className="seg__item" key={option.value}>
            <input
              aria-describedby={option.value === 'auto' ? hintId : undefined}
              checked={pref === option.value}
              name="theme"
              onChange={() => onChoose(option.value)}
              type="radio"
              value={option.value}
            />
            <span className="seg__icon">
              <Icon name={option.icon} />
              {option.value === 'auto' && (
                <Icon className="seg__badge" name={systemTheme === 'dark' ? 'moon' : 'sun'} />
              )}
            </span>
            <span className="seg__text">{option.label}</span>
          </label>
        ))}
        <span className="visually-hidden" id={hintId}>
          Follows your device. Currently {systemTheme}.
        </span>
      </div>
    </fieldset>
  );
}
