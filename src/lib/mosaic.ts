const RHYTHM_GAP = 6;

/**
 * Picks the tiles that become 2×2 "rhythm" frames (about every 7th, alternating left/right).
 *
 * It replays the grid's sparse auto-placement, so a rhythm tile is only placed where the
 * two rows it spans can be completed by the tiles that follow *inside the same page chunk*.
 * That keeps the mosaic free of holes without `grid-auto-flow: dense` (which would break
 * the keyboard order) and keeps earlier tiles stable when "Show more" appends a new chunk.
 */
export function planMosaic(count: number, columns: number, chunk: number): boolean[] {
  const features = new Array<boolean>(count).fill(false);
  if (columns < 2) {
    return features;
  }

  const rows: boolean[][] = [];
  const isFree = (row: number, col: number) => !rows[row]?.[col];
  const occupy = (row: number, col: number) => {
    while (rows.length <= row) {
      rows.push(new Array<boolean>(columns).fill(false));
    }
    rows[row][col] = true;
  };

  let row = 0;
  let col = 0;
  let sinceFeature = RHYTHM_GAP;
  let preferRight = false;

  for (let index = 0; index < count; index += 1) {
    while (!isFree(row, col)) {
      col += 1;
      if (col >= columns) {
        col = 0;
        row += 1;
      }
    }

    const wantedCol = preferRight ? columns - 2 : 0;
    let canFeature =
      sinceFeature >= RHYTHM_GAP &&
      col === wantedCol &&
      isFree(row, col + 1) &&
      isFree(row + 1, col) &&
      isFree(row + 1, col + 1);

    if (canFeature) {
      let companions = columns - 2;
      for (let next = col + 2; next < columns; next += 1) {
        if (isFree(row, next)) {
          companions += 1;
        }
      }
      const chunkEnd = Math.min(count, (Math.floor(index / chunk) + 1) * chunk);
      canFeature = index + companions < chunkEnd;
    }

    if (canFeature) {
      occupy(row, col);
      occupy(row, col + 1);
      occupy(row + 1, col);
      occupy(row + 1, col + 1);
      features[index] = true;
      sinceFeature = 0;
      preferRight = !preferRight;
    } else {
      occupy(row, col);
      sinceFeature += 1;
    }
  }

  return features;
}
