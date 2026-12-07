import { useCallback, useEffect, useState } from 'react';

type Scheme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const SYSTEM_QUERY = '(prefers-color-scheme: dark)';
const THEME_COLORS: Record<Scheme, string> = { light: '#F7EEDB', dark: '#211A2C' };

function readStoredScheme(): Scheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function writeStoredScheme(scheme: Scheme | null) {
  try {
    if (scheme) {
      localStorage.setItem(STORAGE_KEY, scheme);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage can be blocked; the choice then lasts for this visit only.
  }
}

/**
 * Colour scheme override following the "opposite of what is rendered" rule:
 * a choice is only stored while it differs from the system preference, and a stored
 * choice is never dropped just because the system preference later changes.
 */
export function useTheme() {
  const [stored, setStored] = useState<Scheme | null>(readStoredScheme);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(SYSTEM_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(SYSTEM_QUERY);
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setStored(readStoredScheme());
      }
    };

    media.addEventListener('change', onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      media.removeEventListener('change', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    const colorScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (colorScheme) {
      colorScheme.content = stored ?? 'light dark';
    }
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
      const scheme = stored ?? (meta.dataset.scheme === 'dark' ? 'dark' : 'light');
      meta.content = THEME_COLORS[scheme];
    });
  }, [stored]);

  const rendered: Scheme = stored ?? (systemDark ? 'dark' : 'light');

  const toggle = useCallback(() => {
    const target: Scheme = rendered === 'dark' ? 'light' : 'dark';
    const system: Scheme = systemDark ? 'dark' : 'light';
    const next = target === system ? null : target;
    writeStoredScheme(next);
    setStored(next);
  }, [rendered, systemDark]);

  return { rendered, toggle };
}
