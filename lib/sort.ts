import type { SortDirection, SortKey, TrackWithFeatures } from "@/types";

/** Value used for sorting, or null when the track has no data for this key. */
export function getSortValue(
  item: TrackWithFeatures,
  key: SortKey
): string | number | null {
  const { track } = item;
  switch (key) {
    case "title":
      return track.name || null;
    case "artist":
      return track.artists?.[0]?.name || null;
    case "album":
      return track.album?.name || null;
    case "release_date":
      return track.album?.release_date || null;
    case "added_at":
      return item.addedAt;
    case "duration":
      return track.duration_ms ?? null;
    default:
      return item.audioFeatures?.[key] ?? null;
  }
}

/** Stable sort. Tracks without a value always go to the end. */
export function sortTracks(
  tracks: TrackWithFeatures[],
  key: SortKey,
  direction: SortDirection
): TrackWithFeatures[] {
  const sign = direction === "high_to_low" ? -1 : 1;
  return [...tracks].sort((a, b) => {
    const x = getSortValue(a, key);
    const y = getSortValue(b, key);
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    if (typeof x === "string" && typeof y === "string") {
      return sign * x.localeCompare(y);
    }
    return sign * (Number(x) - Number(y));
  });
}
