import { create } from "zustand";
import type {
  SpotifyPlaylist,
  TrackWithFeatures,
  SortKey,
  SortDirection,
} from "@/types";
import { sortTracks } from "@/lib/sort";

interface AppState {
  // Playlist selection
  playlists: SpotifyPlaylist[];
  selectedPlaylist: SpotifyPlaylist | null;
  loadingPlaylists: boolean;

  // Tracks
  tracks: TrackWithFeatures[];
  sortedTracks: TrackWithFeatures[];
  loadingTracks: boolean;

  // Sort configuration
  selectedFeature: SortKey | null;
  sortDirection: SortDirection;
  isSorted: boolean;

  // Save state
  saving: boolean;

  // Actions
  setPlaylists: (playlists: SpotifyPlaylist[]) => void;
  setSelectedPlaylist: (playlist: SpotifyPlaylist | null) => void;
  setLoadingPlaylists: (loading: boolean) => void;
  setTracks: (tracks: TrackWithFeatures[]) => void;
  setLoadingTracks: (loading: boolean) => void;
  setSelectedFeature: (feature: SortKey | null) => void;
  setSortDirection: (direction: SortDirection) => void;
  applySorting: () => void;
  setSaving: (saving: boolean) => void;
  resetSort: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  playlists: [],
  selectedPlaylist: null,
  loadingPlaylists: false,
  tracks: [],
  sortedTracks: [],
  loadingTracks: false,
  selectedFeature: null,
  sortDirection: "low_to_high",
  isSorted: false,
  saving: false,

  setPlaylists: (playlists) => set({ playlists }),
  setSelectedPlaylist: (playlist) =>
    set({
      selectedPlaylist: playlist,
      tracks: [],
      sortedTracks: [],
      isSorted: false,
      selectedFeature: null,
    }),
  setLoadingPlaylists: (loading) => set({ loadingPlaylists: loading }),
  setTracks: (tracks) => set({ tracks, sortedTracks: tracks, isSorted: false }),
  setLoadingTracks: (loading) => set({ loadingTracks: loading }),
  setSelectedFeature: (feature) => set({ selectedFeature: feature }),
  setSortDirection: (direction) => set({ sortDirection: direction }),

  applySorting: () => {
    const { tracks, selectedFeature, sortDirection } = get();
    if (!selectedFeature || tracks.length === 0) return;

    const sorted = sortTracks(tracks, selectedFeature, sortDirection);

    set({ sortedTracks: sorted, isSorted: true });
  },

  setSaving: (saving) => set({ saving }),

  resetSort: () => {
    const { tracks } = get();
    set({ sortedTracks: tracks, isSorted: false });
  },
}));
