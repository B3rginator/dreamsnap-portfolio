import { formatNumber } from '../data';
import type { YearRow } from '../lib/insights';
import { Icon } from './Icon';

/** Season-style recap: one row per calendar year, derived from the data. */
export function YearRecap({ rows }: { rows: YearRow[] }) {
  if (!rows.length) {
    return <p className="recap__empty">Years will show up here once challenges are loaded.</p>;
  }

  return (
    <table className="recap" role="table">
      <caption className="visually-hidden">Results by year</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col">Year</th>
          <th className="recap__h recap__h--pink" scope="col">
            <Icon name="camera" />
            <span>Entered</span>
          </th>
          <th className="recap__h recap__h--blue" scope="col">
            <Icon name="bolt" />
            <span>Best score</span>
          </th>
          <th className="recap__h recap__h--teal" scope="col">
            <Icon name="gem" />
            <span>Moonstones</span>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => (
          <tr key={row.year} role="row">
            <th className="recap__year" role="rowheader" scope="row">
              {row.year}
            </th>
            <td data-label="Entered" role="cell">
              <span className="recap__entered num">
                {formatNumber(row.entered)}
                <span className="recap__of"> of {formatNumber(row.challenges)}</span>
              </span>
              <span aria-hidden="true" className="meter meter--thin">
                <span style={{ inlineSize: `${row.challenges ? (row.entered / row.challenges) * 100 : 0}%` }} />
              </span>
            </td>
            <td className="num" data-label="Best score" role="cell">
              {row.best > 0 ? formatNumber(row.best) : '—'}
            </td>
            <td className="num" data-label="Moonstones" role="cell">
              {formatNumber(row.moonstones)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
