import type {
  SpotifyPlaylist,
  SpotifyPlaylistItem,
  SpotifyTrack,
  AudioFeatures,
} from "@/types";
import { ipv4Fetch } from "@/lib/ipv4-fetch";
import { planMoves } from "@/lib/reorder";

const SPOTIFY_BASE =
  process.env.SPOTIFY_API_BASE ?? "https://api.spotify.com/v1";

const MAX_RETRIES = 5;

async function spotifyFetch<T>(
  url: string,
  accessToken: string,
  options?: RequestInit,
  attempt = 0
): Promise<T> {
  const fullUrl = url.startsWith("http") ? url : `${SPOTIFY_BASE}${url}`;

  const response = await ipv4Fetch(fullUrl, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (response.status === 429 && attempt < MAX_RETRIES) {
    const seconds = Number(response.headers.get("retry-after")) || 1;
    // Long bans are reported to the user instead of blocking the request.
    if (seconds <= 30) {
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
      return spotifyFetch<T>(url, accessToken, options, attempt + 1);
    }
  }

  if (!response.ok) {
    const rawBody = await response.text().catch(() => response.statusText);
    console.error(
      `[Spotify API] ${response.status} ${response.url ?? fullUrl}\n`,
      rawBody
    );
    let parsed: { error?: { message?: string }; message?: string } = {};
    try {
      parsed = JSON.parse(rawBody) as typeof parsed;
    } catch {
      // rawBody was not JSON — use as-is in the message
    }
    throw new Error(
      parsed.error?.message ??
        parsed.message ??
        `Spotify API error ${response.status}: ${rawBody.slice(0, 120)}`
    );
  }

  if (response.status === 204) return {} as T;
  return response.json() as Promise<T>;
}

interface PaginatedResponse<T> {
  items?: (T | null)[];
  next?: string | null;
}

export async function getUserPlaylists(
  accessToken: string
): Promise<SpotifyPlaylist[]> {
  const playlists: SpotifyPlaylist[] = [];
  let nextUrl: string | null = `${SPOTIFY_BASE}/me/playlists?limit=50`;

  do {
    const page: PaginatedResponse<SpotifyPlaylist> = await spotifyFetch<PaginatedResponse<SpotifyPlaylist>>(
      nextUrl,
      accessToken
    );
    // Filter out null/undefined items and playlists with no id
    const validItems = (page.items ?? []).filter(
      (p: SpotifyPlaylist | null): p is SpotifyPlaylist => p != null && !!p.id
    );
    playlists.push(...validItems);
    nextUrl = page.next ?? null;
  } while (nextUrl);

  return playlists;
}

interface RawPlaylistItem {
  added_at?: string;
  item?: SpotifyTrack | null;
}

async function getRawPlaylistItems(
  accessToken: string,
  playlistId: string
): Promise<RawPlaylistItem[]> {
  const items: RawPlaylistItem[] = [];
  let nextUrl: string | null = `${SPOTIFY_BASE}/playlists/${playlistId}/items?limit=50`;

  do {
    const page: PaginatedResponse<RawPlaylistItem> = await spotifyFetch<
      PaginatedResponse<RawPlaylistItem>
    >(nextUrl, accessToken);
    // Keep nulls: positions matter when saving the new order
    items.push(...(page.items ?? []).map((i) => i ?? {}));
    nextUrl = page.next ?? null;
  } while (nextUrl);

  return items;
}

/** Sortable tracks of a playlist: no local files, no podcast episodes. */
export async function getPlaylistTracks(
  accessToken: string,
  playlistId: string
): Promise<SpotifyPlaylistItem[]> {
  const items = await getRawPlaylistItems(accessToken, playlistId);
  return items
    .filter(
      ({ item }) =>
        !!item?.id && !item.is_local && !!item.uri?.startsWith("spotify:track:")
    )
    .map(({ item, added_at }) => ({ track: item as SpotifyTrack, added_at }));
}

interface AudioFeaturesResponse {
  audio_features?: (AudioFeatures | null)[] | null;
}

export async function getAudioFeatures(
  accessToken: string,
  trackIds: string[]
): Promise<AudioFeatures[]> {
  if (trackIds.length === 0) return [];

  const allFeatures: AudioFeatures[] = [];

  for (let i = 0; i < trackIds.length; i += 100) {
    const chunk = trackIds.slice(i, i + 100);
    const data = await spotifyFetch<AudioFeaturesResponse>(
      `/audio-features?ids=${chunk.join(",")}`,
      accessToken
    );
    const features = (data.audio_features ?? []).filter(
      (f): f is AudioFeatures => f != null && !!f.id
    );
    allFeatures.push(...features);
  }

  return allFeatures;
}

/**
 * Moves tracks one by one instead of replacing the whole list. Slower, but nothing is
 * ever removed: local files stay, "date added" is kept, and an error halfway
 * leaves a partly sorted playlist, not a shorter one.
 */
export async function reorderPlaylistTracks(
  accessToken: string,
  playlistId: string,
  uris: string[]
): Promise<void> {
  const current = (await getRawPlaylistItems(accessToken, playlistId)).map(
    ({ item }) => item?.uri ?? ""
  );

  for (const { from, to } of planMoves(current, uris)) {
    await spotifyFetch(`/playlists/${playlistId}/items`, accessToken, {
      method: "PUT",
      body: JSON.stringify({ range_start: from, insert_before: to, range_length: 1 }),
    });
  }
}
