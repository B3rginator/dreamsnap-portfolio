import type { DreamSnap } from '../data';

export type Metrics = {
  total: number;
  participatedCount: number;
  totalMoonstones: number;
  averageScore: number;
  bestRankingSnap: DreamSnap | null;
  highestScore: number;
};

export const NO_SNAPS: DreamSnap[] = [];

/** README rules: entries = score > 0 or mine; the average counts every entry, zeros included. */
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

  return { total, participatedCount, totalMoonstones, averageScore, bestRankingSnap, highestScore };
}
