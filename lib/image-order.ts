// Photo order helpers for the product form. The first photo of a colour is its primary photo (like Etsy).

/** Move one item to a new index (returns a new array; out-of-range or same index returns a copy). */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  if (from === to || from < 0 || to < 0 || from >= next.length || to >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Only the first photo is primary. */
export function primaryFirst<T extends { isMain?: boolean }>(list: T[]): T[] {
  return list.map((img, i) => ({ ...img, isMain: i === 0 }));
}
