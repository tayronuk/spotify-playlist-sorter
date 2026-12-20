export interface Move {
  from: number;
  to: number;
}

/**
 * Plans the single-item moves that bring `target` to the top of `current`, in order.
 * Items that are in `current` but not in `target` (local files, episodes) end up after them.
 * Throws if `target` has an item that is not in the playlist any more.
 */
export function planMoves(current: string[], target: string[]): Move[] {
  const list = [...current];
  const moves: Move[] = [];
  target.forEach((uri, to) => {
    const from = list.indexOf(uri, to);
    if (from === -1) {
      throw new Error("The playlist changed on Spotify. Reload it and try again.");
    }
    if (from !== to) {
      list.splice(to, 0, ...list.splice(from, 1));
      moves.push({ from, to });
    }
  });
  return moves;
}
