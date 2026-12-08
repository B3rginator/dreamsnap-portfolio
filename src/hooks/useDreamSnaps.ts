import { useEffect, useState } from 'react';
import { parseDreamSnaps, type DreamSnap } from '../data';

type DreamSnapsState = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  loadError: string;
  invalidCount: number;
};

export function useDreamSnaps(): DreamSnapsState {
  const [state, setState] = useState<DreamSnapsState>({
    dreamsnaps: [],
    loading: true,
    loadError: '',
    invalidCount: 0,
  });

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/dreamsnaps.json`);
        if (!response.ok) {
          throw new Error(`The data file could not be loaded (HTTP ${response.status}).`);
        }

        const parsed = parseDreamSnaps(await response.json());
        if (active) {
          setState({
            dreamsnaps: parsed.dreamsnaps,
            loading: false,
            loadError: '',
            invalidCount: parsed.invalidCount,
          });
        }
      } catch (error) {
        if (active) {
          setState((current) => ({
            ...current,
            loading: false,
            loadError:
              error instanceof Error ? error.message : 'An unknown error occurred while loading.',
          }));
        }
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
