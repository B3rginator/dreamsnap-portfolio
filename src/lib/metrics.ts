import { sortDreamSnaps, type DreamSnap } from '../data';

export type HighscoreKey = 'score' | 'ranking';

export type Metrics = {
  total: number;
  participatedCount: number;
  totalMoonstones: number;
  averageScore: number;
  highestScore: number;
  bestRankingSnap: DreamSnap | null;
};

export function computeMetrics(dreamsnaps: DreamSnap[]): Metrics {
  const total = dreamsnaps.length;
  const participatedCount = dreamsnaps.filter((snap) => snap.score > 0 || snap.isMine).length;
  const totalMoonstones = dreamsnaps.reduce((sum, snap) => sum + snap.rewards.moonstones, 0);
  const averageScore =
    total === 0 ? 0 : dreamsnaps.reduce((sum, snap) => sum + snap.score, 0) / total;
  const bestRankingSnap = dreamsnaps
    .filter((snap) => snap.ranking > 0)
    .reduce<DreamSnap | null>(
      (best, snap) => (best === null || snap.ranking < best.ranking ? snap : best),
      null,
    );
  const highestScore = dreamsnaps.reduce((highest, snap) => Math.max(highest, snap.score), 0);

  return { total, participatedCount, totalMoonstones, averageScore, highestScore, bestRankingSnap };
}

export function getHighscoreItems(dreamsnaps: DreamSnap[], key: HighscoreKey): DreamSnap[] {
  const eligible = key === 'ranking' ? dreamsnaps.filter((snap) => snap.ranking > 0) : dreamsnaps;
  return sortDreamSnaps(eligible, key).slice(0, 10);
}

/** Chart points: one per DreamSnap with a result for the metric, oldest first. */
export function getHistoryPoints(dreamsnaps: DreamSnap[], key: HighscoreKey): DreamSnap[] {
  return dreamsnaps
    .filter((snap) => snap[key] > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
}
