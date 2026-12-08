import { formatNumber, type DreamSnap } from '../data';
import { formatRank } from '../lib/format';
import { Icon } from './Icon';

/**
 * Three tiny stat stamps (score, rank, Moonstones). The stamps are visual shorthand,
 * so a full sentence for assistive tech sits beside them under `id`.
 */
export function StatStamps({ snap, id }: { snap: DreamSnap; id: string }) {
  const rank = snap.ranking > 0 ? `rank ${formatRank(snap.ranking)}` : 'not ranked';

  return (
    <>
      <span aria-hidden="true" className="stamps">
        <span className="stamp stamp--score">
          <Icon name="star" />
          <span className="num">{formatNumber(snap.score)}</span>
        </span>
        <span className="stamp stamp--rank">
          <Icon name="rosette" />
          <span className="num">{formatRank(snap.ranking)}</span>
        </span>
        <span className="stamp stamp--gems">
          <Icon name="gem" />
          <span className="num">{formatNumber(snap.rewards.moonstones)}</span>
        </span>
      </span>
      <span className="visually-hidden" id={id}>
        Score {formatNumber(snap.score)}, {rank}, {formatNumber(snap.rewards.moonstones)} Moonstones
      </span>
    </>
  );
}
