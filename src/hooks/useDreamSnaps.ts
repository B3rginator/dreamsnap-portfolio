import { useEffect, useState } from 'react';
import { parseDreamSnaps, type DreamSnap } from '../data';

export type DataState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; dreamsnaps: DreamSnap[]; invalidCount: number };

export function useDreamSnaps(): DataState {
  const [state, setState] = useState<DataState>({ status: 'loading' });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/dreamsnaps.json`);
        if (!response.ok) {
          throw new Error(`The data file could not be loaded (HTTP ${response.status}).`);
        }

        const parsed = parseDreamSnaps(await response.json());
        if (active) {
          setState({ status: 'ready', ...parsed });
        }
      } catch (error) {
        if (active) {
          setState({
            status: 'error',
            message:
              error instanceof Error ? error.message : 'An unknown error occurred while loading.',
          });
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
