"use client";

import { useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import Image from "next/image";
import { Music, ChevronDown, ListMusic } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/app-store";
import type { SpotifyPlaylist, SpotifyTrack, AudioFeatures } from "@/types";

// ─── helpers ─────────────────────────────────────────────────────────────────

/**
 * Fetch audio features for a batch of track IDs from our own API route.
 * Returns only features that Spotify returned successfully; never throws.
 */
async function fetchFeatureChunk(ids: string[]): Promise<AudioFeatures[]> {
  if (ids.length === 0) return [];
  try {
    const res = await fetch(
      `/api/spotify/audio-features?ids=${ids.join(",")}`
    );
    if (!res.ok) {
      const body = await res.text().catch(() => res.statusText);
      console.error(
        `[PlaylistSelector] audio-features chunk failed (${res.status}):`,
        body
      );
      return [];
    }
    const data = (await res.json()) as { features?: AudioFeatures[] };
    return (data.features ?? []).filter((f): f is AudioFeatures => f?.id != null);
  } catch (err) {
    console.error("[PlaylistSelector] audio-features chunk error:", err);
    return [];
  }
}

// ─── component ───────────────────────────────────────────────────────────────

const FEATURE_CHUNK_SIZE = 100; // Spotify's hard limit per request

export function PlaylistSelector() {
  const { data: session } = useSession();
  const t = useTranslations("dashboard");
  const tToast = useTranslations("toast");

  const {
    playlists,
    selectedPlaylist,
    loadingPlaylists,
    setPlaylists,
    setSelectedPlaylist,
    setLoadingPlaylists,
    setTracks,
    setLoadingTracks,
    setSelectedFeature,
  } = useAppStore();

  // ── load user playlists once ──────────────────────────────────────────────

  const loadPlaylists = useCallback(async () => {
    if (!session?.accessToken || playlists.length > 0) return;
    setLoadingPlaylists(true);
    try {
      const res = await fetch("/api/spotify/playlists");
      if (!res.ok) {
        const body = await res.text().catch(() => res.statusText);
        console.error("[PlaylistSelector] playlists fetch failed:", body);
        throw new Error("Failed to fetch playlists");
      }
      const data = (await res.json()) as { playlists?: SpotifyPlaylist[] };
      setPlaylists((data.playlists ?? []).filter((p) => p?.id));
    } catch (err) {
      console.error("[PlaylistSelector] loadPlaylists error:", err);
      toast.error(tToast("load_error"), {
        description: tToast("load_error_desc"),
      });
    } finally {
      setLoadingPlaylists(false);
    }
  }, [session?.accessToken, playlists.length, setPlaylists, setLoadingPlaylists, tToast]);

  useEffect(() => {
    loadPlaylists();
  }, [loadPlaylists]);

  // ── select a playlist ─────────────────────────────────────────────────────

  const handleSelectPlaylist = async (playlist: SpotifyPlaylist) => {
    if (!playlist.id || selectedPlaylist?.id === playlist.id) return;

    // Update store immediately so the trigger label reflects the selection
    setSelectedPlaylist(playlist);
    setSelectedFeature(null);

    // Always fetch from the tracks API — the simplified playlist object that
    // Spotify returns in /me/playlists can omit or misreport tracks.total
    // (especially for private/collaborative playlists), so it is NOT a reliable
    // signal. The actual /playlists/{id}/items response is the source of truth.
    setLoadingTracks(true);

    try {
      // ── 1. Fetch playlist tracks ────────────────────────────────────────
      const tracksRes = await fetch(`/api/spotify/tracks/${playlist.id}`);
      if (!tracksRes.ok) {
        const body = await tracksRes.text().catch(() => tracksRes.statusText);
        console.error(
          `[PlaylistSelector] tracks fetch failed (${tracksRes.status}):`,
          body
        );
        throw new Error(`Tracks API error ${tracksRes.status}`);
      }

      const tracksData = (await tracksRes.json()) as {
        items?: { track: SpotifyTrack; added_at?: string }[];
        error?: string;
      };

      if (tracksData.error) {
        throw new Error(tracksData.error);
      }

      const validItems = tracksData.items ?? [];

      // ── 2. Fetch audio features in chunks of 100 ────────────────────────
      // Chunking is REQUIRED: the /audio-features endpoint rejects >100 IDs,
      // and a single long URL (e.g. 500 tracks × 22 chars) exceeds Node's
      // default 8 KB URL limit.
      const trackIds = validItems.map((i) => i.track.id);
      const featureMap = new Map<string, AudioFeatures>();

      for (let i = 0; i < trackIds.length; i += FEATURE_CHUNK_SIZE) {
        const chunk = trackIds.slice(i, i + FEATURE_CHUNK_SIZE);
        // Non-fatal: a failed chunk means those tracks get null audio features,
        // which the UI already handles gracefully with a "—" placeholder.
        const chunkFeatures = await fetchFeatureChunk(chunk);
        // Apps created after Nov 2024 have no access: do not repeat a call that cannot work
        if (chunkFeatures.length === 0) break;
        for (const f of chunkFeatures) {
          featureMap.set(f.id, f);
        }
      }

      // ── 3. Merge and commit to store ────────────────────────────────────
      const tracksWithFeatures = validItems.map((item) => ({
        track: item.track,
        audioFeatures: featureMap.get(item.track.id) ?? null,
        addedAt: item.added_at ?? null,
      }));

      setTracks(tracksWithFeatures);

      if (tracksWithFeatures.length === 0) {
        // Playlist had a non-zero total but every track was local/null after filtering
        toast.info(tToast("empty_playlist"), {
          description: tToast("empty_playlist_desc"),
        });
      } else {
        toast.success(tToast("tracks_loaded"), {
          description: tToast("tracks_loaded_desc", {
            count: tracksWithFeatures.length,
          }),
        });
      }
    } catch (err) {
      console.error("[PlaylistSelector] handleSelectPlaylist error:", err);
      const message = err instanceof Error ? err.message : String(err);
      toast.error(tToast("load_error"), {
        description: message || tToast("load_error_desc"),
      });
    } finally {
      setLoadingTracks(false);
    }
  };

  // ── render ────────────────────────────────────────────────────────────────

  const playlistImage = selectedPlaylist?.images?.[0]?.url;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <ListMusic className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-foreground">
          {t("select_playlist")}
        </span>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger className="w-full flex items-center justify-between rounded-lg border border-border/60 bg-card hover:bg-accent text-left py-2.5 px-3 h-auto transition-colors text-sm">
          {loadingPlaylists ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Skeleton className="h-8 w-8 rounded shrink-0" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ) : selectedPlaylist ? (
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {playlistImage ? (
                <Image
                  src={playlistImage}
                  alt={selectedPlaylist.name ?? "Playlist"}
                  width={32}
                  height={32}
                  className="rounded shrink-0 object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded bg-muted flex items-center justify-center shrink-0">
                  <Music className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-foreground truncate">
                  {selectedPlaylist.name ?? "Playlist"}
                </span>
                {/* Only show count when Spotify returned a real value */}
                {(selectedPlaylist.items?.total ?? 0) > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {t("tracks_count", { count: selectedPlaylist.items!.total })}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground text-sm flex-1">
              {t("select_playlist_placeholder")}
            </span>
          )}
          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="w-(--anchor-width) max-h-80 overflow-y-auto bg-card border-border"
          align="start"
        >
          {/* Section header — plain div inside DropdownMenuGroup (Base UI requirement) */}
          <DropdownMenuGroup>
            <div className="px-1.5 py-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {t("select_playlist")}
            </div>
          </DropdownMenuGroup>

          <DropdownMenuSeparator className="bg-border" />

          {/* Playlist items */}
          <DropdownMenuGroup>
            {loadingPlaylists ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2 px-2 py-1.5">
                  <Skeleton className="h-8 w-8 rounded shrink-0" />
                  <div className="flex-1">
                    <Skeleton className="h-3 w-full mb-1" />
                    <Skeleton className="h-2 w-16" />
                  </div>
                </div>
              ))
            ) : playlists.length === 0 ? (
              <DropdownMenuItem disabled className="text-muted-foreground">
                {t("no_playlists")}
              </DropdownMenuItem>
            ) : (
              playlists.map((playlist) => (
                <DropdownMenuItem
                  key={playlist.id}
                  onClick={() => handleSelectPlaylist(playlist)}
                  className={`gap-2.5 cursor-pointer py-2 ${
                    selectedPlaylist?.id === playlist.id
                      ? "bg-primary/10 text-primary"
                      : ""
                  }`}
                >
                  {playlist.images?.[0]?.url ? (
                    <Image
                      src={playlist.images[0].url}
                      alt={playlist.name ?? "Playlist"}
                      width={32}
                      height={32}
                      className="rounded shrink-0 object-cover"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded bg-muted flex items-center justify-center shrink-0">
                      <Music className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-medium truncate">
                      {playlist.name ?? "Playlist"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {/* Only render the count when Spotify gave us a real number */}
                      {(playlist.items?.total ?? 0) > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {t("tracks_count", { count: playlist.items!.total })}
                        </span>
                      )}
                      {playlist.public === false && (
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1 py-0 h-4"
                        >
                          Private
                        </Badge>
                      )}
                    </div>
                  </div>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
