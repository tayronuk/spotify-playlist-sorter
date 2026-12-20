export interface SpotifyImage {
  url: string;
  height: number | null;
  width: number | null;
}

export interface SpotifyArtist {
  id?: string;
  name?: string;
}

export interface SpotifyAlbum {
  id?: string;
  name?: string;
  images?: SpotifyImage[];
  release_date?: string;
}

export interface SpotifyTrack {
  id: string;
  uri: string;
  name?: string;
  artists?: SpotifyArtist[];
  album?: SpotifyAlbum;
  duration_ms?: number;
  preview_url?: string | null;
  is_local?: boolean;
}

export interface SpotifyPlaylistItem {
  track: SpotifyTrack | null;
  added_at?: string;
}

export interface SpotifyPlaylist {
  id: string;
  name?: string;
  description?: string | null;
  images?: SpotifyImage[];
  items?: {
    total: number;
  } | null;
  owner?: {
    id: string;
    display_name?: string;
  } | null;
  public?: boolean | null;
}

export interface AudioFeatures {
  id: string;
  acousticness: number;
  danceability: number;
  energy: number;
  instrumentalness: number;
  liveness: number;
  loudness: number;
  speechiness: number;
  tempo: number;
  valence: number;
}

export interface TrackWithFeatures {
  track: SpotifyTrack;
  audioFeatures: AudioFeatures | null;
  addedAt: string | null;
}

export type AudioFeatureKey =
  | "acousticness"
  | "danceability"
  | "energy"
  | "instrumentalness"
  | "liveness"
  | "loudness"
  | "speechiness"
  | "tempo"
  | "valence";

/** Sort keys that come from the playlist itself and always work. */
export type TrackFieldKey =
  | "title"
  | "artist"
  | "album"
  | "release_date"
  | "added_at"
  | "duration";

export type SortKey = TrackFieldKey | AudioFeatureKey;

export type SortDirection = "high_to_low" | "low_to_high";
