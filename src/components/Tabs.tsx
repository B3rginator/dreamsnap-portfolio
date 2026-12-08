import { useRef, type CSSProperties, type KeyboardEvent } from 'react';
import { Icon, type IconName } from './Icon';

export type TabOption<T extends string> = { value: T; label: string; icon?: IconName };

type Props<T extends string> = {
  /** Base id; tab ids are `${id}-${value}` so a tabpanel can reference them. */
  id: string;
  label: string;
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Segmented control with the WAI-ARIA tabs pattern: roving tabindex, selection follows focus. */
export function SegmentedTabs<T extends string>({
  id,
  label,
  options,
  value,
  onChange,
  className,
}: Props<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = options.length - 1;
    let next = index;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    else return;

    event.preventDefault();
    onChange(options[next].value);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div
      aria-label={label}
      className={className ? `seg ${className}` : 'seg'}
      onKeyDown={onKeyDown}
      ref={listRef}
      role="tablist"
      style={{ '--n': options.length, '--i': index } as CSSProperties}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            aria-selected={selected}
            className="seg__item"
            id={`${id}-${option.value}`}
            key={option.value}
            onClick={() => onChange(option.value)}
            role="tab"
            tabIndex={selected ? 0 : -1}
            type="button"
          >
            {option.icon && <Icon name={option.icon} />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
