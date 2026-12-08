import { useCallback, useEffect, useState } from 'react';

export type Scheme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const THEME_COLORS: Record<Scheme, string> = { light: '#f5f2eb', dark: '#0a0a0b' };

function systemQuery(): MediaQueryList {
  return window.matchMedia('(prefers-color-scheme: dark)');
}

function readStored(): Scheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

/** Mirrors the override into <meta name="color-scheme"> (CSS keys off it) and the theme-color metas. */
function applyOverride(override: Scheme | null) {
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute('content', override ?? 'light dark');
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = THEME_COLORS[override ?? (meta.dataset.scheme as Scheme)];
  });
}

/**
 * Two-state toggle: the stored value is only ever the *opposite* of the system preference.
 * Toggling back to what the system already shows removes the override instead of pinning it.
 */
export function useTheme() {
  const [override, setOverride] = useState<Scheme | null>(readStored);
  const [systemDark, setSystemDark] = useState(() => systemQuery().matches);

  useEffect(() => {
    const query = systemQuery();
    const onChange = () => setSystemDark(query.matches);
    query.addEventListener('change', onChange);
    onChange();
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        const next = readStored();
        setOverride(next);
        applyOverride(next);
      }
    }

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const scheme: Scheme = override ?? (systemDark ? 'dark' : 'light');

  const toggle = useCallback(() => {
    const target: Scheme = scheme === 'dark' ? 'light' : 'dark';
    const system: Scheme = systemDark ? 'dark' : 'light';
    const next = target === system ? null : target;

    try {
      if (next) {
        localStorage.setItem(STORAGE_KEY, next);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage can be blocked; the choice still applies for this visit.
    }

    setOverride(next);
    applyOverride(next);
  }, [scheme, systemDark]);

  return { scheme, toggle };
}
