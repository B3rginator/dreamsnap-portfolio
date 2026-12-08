import { useEffect, useState } from 'react';
import { parseDreamSnaps, type DreamSnap } from '../data';

type State = {
  dreamsnaps: DreamSnap[];
  loading: boolean;
  error: string;
  invalidCount: number;
};

export function useDreamSnaps(): State {
  const [state, setState] = useState<State>({
    dreamsnaps: [],
    loading: true,
    error: '',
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
            invalidCount: parsed.invalidCount,
            loading: false,
            error: '',
          });
        }
      } catch (error) {
        if (active) {
          setState((current) => ({
            ...current,
            loading: false,
            error:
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
