export function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [result[i], result[other]] = [result[other], result[i]];
  }
  return result;
}

const isWide = ({ width, height }) => width > height;

// Tall photos get a column each, and each wide one shares a column with the next wide one, unless they go in one row.
export function photoColumns(photos, oneRow) {
  const columns = [];
  let waiting = null;
  for (const photo of photos) {
    if (waiting && isWide(photo)) {
      waiting.push(photo);
      waiting = null;
    } else {
      const column = [photo];
      columns.push(column);
      if (isWide(photo) && !oneRow) {
        waiting = column;
      }
    }
  }
  return columns;
}

// The width a column needs, compared to its height, to show its photos without cropping them.
export function columnRatio(column) {
  return 1 / column.reduce((sum, { width, height }) => sum + height / width, 0);
}
