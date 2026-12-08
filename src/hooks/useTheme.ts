import { useCallback, useEffect, useState } from 'react';

export type ThemePref = 'auto' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'theme';
const CHROME_COLOR: Record<ResolvedTheme, string> = { light: '#EEF2FF', dark: '#0F0F23' };

function readStored(): ThemePref {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'auto';
  } catch {
    return 'auto';
  }
}

/** Mirrors the choice into <meta name="color-scheme"> (CSS maps it to color-scheme) and the browser chrome colour. */
function applyToDocument(pref: ThemePref, resolved: ResolvedTheme) {
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute('content', pref === 'auto' ? 'light dark' : pref);

  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    const media = meta.getAttribute('media') ?? '';
    const own: ResolvedTheme = media.includes('dark') ? 'dark' : 'light';
    meta.setAttribute('content', CHROME_COLOR[pref === 'auto' ? own : resolved]);
  });
}

/**
 * Three-state theme: Auto (no stored value, follows the system), Light, Dark.
 * A stored value is never removed because the system preference changed.
 */
export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(readStored);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setSystemDark(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setPref(readStored());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const resolved: ResolvedTheme = pref === 'auto' ? (systemDark ? 'dark' : 'light') : pref;

  useEffect(() => {
    applyToDocument(pref, resolved);
  }, [pref, resolved]);

  const choose = useCallback((next: ThemePref) => {
    try {
      if (next === 'auto') {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Storage can be blocked; the choice still applies for this visit.
    }
    setPref(next);
  }, []);

  return { pref, resolved, systemTheme: (systemDark ? 'dark' : 'light') as ResolvedTheme, choose };
}
