"use client";

import { useTranslations } from "next-intl";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import Image from "next/image";
import { useState, useRef, useCallback } from "react";
import { Play, Pause, Music, GripVertical } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppStore } from "@/store/app-store";
import { getSortValue } from "@/lib/sort";
import type { AudioFeatureKey, SortKey } from "@/types";

function formatDuration(ms: number | undefined): string {
  if (!ms || ms <= 0) return "—";
  const total = Math.floor(ms / 1000);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatFeatureValue(key: AudioFeatureKey, value: number): string {
  if (key === "tempo") return `${value.toFixed(0)} BPM`;
  if (key === "loudness") return `${value.toFixed(1)} dB`;
  return value.toFixed(3);
}

function formatFieldValue(key: SortKey, value: string | number | null): string {
  if (value === null) return "—";
  if (key === "duration") return formatDuration(Number(value));
  if (key === "added_at") return String(value).slice(0, 10);
  return String(value);
}

function FeatureBadge({
  value,
  featureKey,
}: {
  value: number;
  featureKey: AudioFeatureKey;
}) {
  let normalized = value;
  if (featureKey === "tempo") normalized = Math.min((value - 50) / 150, 1);
  else if (featureKey === "loudness") normalized = Math.min((value + 60) / 60, 1);

  const hue = normalized * 120;
  const color = `oklch(0.65 0.18 ${hue + 20})`;

  return (
    <span
      className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-mono font-medium tabular-nums"
      style={{
        color,
        backgroundColor: `color-mix(in oklch, ${color} 15%, transparent)`,
      }}
    >
      {formatFeatureValue(featureKey, value)}
    </span>
  );
}

interface AudioPlayerButtonProps {
  previewUrl: string | null | undefined;
}

function AudioPlayerButton({ previewUrl }: AudioPlayerButtonProps) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleToggle = useCallback(() => {
    if (!previewUrl) return;

    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
    } else {
      if (!audioRef.current) {
        audioRef.current = new Audio(previewUrl);
        audioRef.current.volume = 0.6;
        audioRef.current.onended = () => setPlaying(false);
      }
      audioRef.current.play().catch(() => setPlaying(false));
      setPlaying(true);
    }
  }, [previewUrl, playing]);

  if (!previewUrl) {
    return (
      <div className="h-7 w-7 flex items-center justify-center rounded-full bg-muted/50 opacity-30">
        <Play className="h-3 w-3 text-muted-foreground" />
      </div>
    );
  }

  return (
    <button
      onClick={handleToggle}
      className={`h-7 w-7 flex items-center justify-center rounded-full transition-all duration-150 ${
        playing
          ? "bg-primary text-primary-foreground"
          : "bg-transparent text-muted-foreground hover:bg-primary hover:text-primary-foreground"
      }`}
      title={playing ? "Pause" : "Play preview"}
    >
      {playing ? (
        <Pause className="h-3 w-3" />
      ) : (
        <Play className="h-3 w-3 translate-x-px" />
      )}
    </button>
  );
}

export function TrackTable() {
  const t = useTranslations("dashboard");
  const { sortedTracks, loadingTracks, selectedFeature, isSorted, selectedPlaylist } =
    useAppStore();

  const FEATURE_LABELS: Record<SortKey, string> = {
    title: t("field_title"),
    artist: t("field_artist"),
    album: t("field_album"),
    release_date: t("field_release_date"),
    added_at: t("field_added_at"),
    duration: t("field_duration"),
    acousticness: t("feature_acousticness"),
    danceability: t("feature_danceability"),
    energy: t("feature_energy"),
    instrumentalness: t("feature_instrumentalness"),
    liveness: t("feature_liveness"),
    loudness: t("feature_loudness"),
    speechiness: t("feature_speechiness"),
    tempo: t("feature_tempo"),
    valence: t("feature_valence"),
  };

  if (loadingTracks) {
    return (
      <div className="rounded-xl border border-border/60 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="w-8" />
              <TableHead className="w-10" />
              <TableHead>{t("table_track")}</TableHead>
              <TableHead className="hidden sm:table-cell">
                {t("table_artist")}
              </TableHead>
              <TableHead className="text-right w-28">—</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 8 }).map((_, i) => (
              <TableRow key={i} className="border-border/60">
                <TableCell>
                  <Skeleton className="h-4 w-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-10 w-10 rounded" />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <Skeleton className="h-3 w-28" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-5 w-16 ml-auto" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  if (sortedTracks.length === 0) {
    // Two distinct empty states:
    // A) A playlist is selected but has no sortable tracks (empty / all-local)
    // B) No playlist selected yet
    const isEmptyPlaylist = selectedPlaylist !== null;

    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/60 py-20 gap-3">
        <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
          <Music className="h-6 w-6 text-muted-foreground" />
        </div>
        <div className="flex flex-col items-center gap-1 text-center max-w-xs px-4">
          <p className="text-sm font-medium text-foreground">
            {isEmptyPlaylist ? t("table_empty_playlist") : t("table_empty")}
          </p>
          {isEmptyPlaylist && (
            <p className="text-xs text-muted-foreground">
              {t("table_empty_playlist_desc")}
            </p>
          )}
        </div>
      </div>
    );
  }

  // The same track can be in a playlist twice, so the URI alone is not a unique key
  const seen = new Map<string, number>();
  const rowKeys = sortedTracks.map(({ track }) => {
    const n = seen.get(track.uri) ?? 0;
    seen.set(track.uri, n + 1);
    return `${track.uri}#${n}`;
  });

  return (
    <div className="rounded-xl border border-border/60 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/60 bg-card/50">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("table_title")}
        </span>
        <div className="flex items-center gap-2">
          {isSorted && selectedFeature && (
            <Badge variant="secondary" className="text-xs">
              {t("sorted_by", { feature: FEATURE_LABELS[selectedFeature] })}
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {t("tracks_count", { count: sortedTracks.length })}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead className="w-8 text-center">#</TableHead>
              <TableHead className="w-10" />
              <TableHead>{t("table_track")}</TableHead>
              <TableHead className="hidden md:table-cell">
                {t("table_artist")}
              </TableHead>
              <TableHead className="hidden sm:table-cell text-center w-16">
                {t("time")}
              </TableHead>
              {selectedFeature && (
                <TableHead className="text-right w-32">
                  {t("table_feature", {
                    feature: FEATURE_LABELS[selectedFeature],
                  })}
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            <LayoutGroup>
              <AnimatePresence mode="popLayout" initial={false}>
                {sortedTracks.map((item, index) => {
                  const { track, audioFeatures } = item;

                  // Defensive: skip rows without a URI (would corrupt the save payload)
                  if (!track?.uri) return null;

                  // Pick the smallest available album image, fall back to last
                  const images = track.album?.images ?? [];
                  const coverImage =
                    images.find((img) => img.height === 64) ??
                    images[images.length - 1] ??
                    null;

                  const artistNames =
                    (track.artists ?? [])
                      .map((a) => a?.name)
                      .filter(Boolean)
                      .join(", ") || "Unknown Artist";

                  const sortValue = selectedFeature
                    ? getSortValue(item, selectedFeature)
                    : null;

                  return (
                    <motion.tr
                      key={rowKeys[index]}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="track-row border-border/40 group hover:bg-accent/60 transition-colors"
                    >
                      {/* Row number / grip */}
                      <TableCell className="text-center">
                        <span className="text-xs text-muted-foreground tabular-nums group-hover:hidden">
                          {index + 1}
                        </span>
                        <GripVertical className="h-3.5 w-3.5 text-muted-foreground hidden group-hover:block mx-auto" />
                      </TableCell>

                      {/* Album Art + Play Button */}
                      <TableCell>
                        <div className="relative h-10 w-10 shrink-0">
                          {coverImage?.url ? (
                            <Image
                              src={coverImage.url}
                              alt={track.album?.name ?? track.name ?? "Album"}
                              fill
                              sizes="40px"
                              className="rounded object-cover"
                            />
                          ) : (
                            <div className="h-full w-full rounded bg-muted flex items-center justify-center">
                              <Music className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                            <AudioPlayerButton
                              previewUrl={track.preview_url}
                            />
                          </div>
                        </div>
                      </TableCell>

                      {/* Title + Album (on mobile: shows artist instead) */}
                      <TableCell>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium text-foreground truncate max-w-[180px] sm:max-w-[260px]">
                            {track.name ?? "Unknown Track"}
                          </span>
                          <span className="text-xs text-muted-foreground truncate max-w-[180px] sm:max-w-[260px] md:hidden">
                            {artistNames}
                          </span>
                          <span className="text-xs text-muted-foreground truncate max-w-[140px] hidden md:inline">
                            {track.album?.name ?? ""}
                          </span>
                        </div>
                      </TableCell>

                      {/* Artist */}
                      <TableCell className="hidden md:table-cell">
                        <span className="text-sm text-muted-foreground truncate max-w-[160px] block">
                          {artistNames}
                        </span>
                      </TableCell>

                      {/* Duration */}
                      <TableCell className="hidden sm:table-cell text-center">
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {formatDuration(track.duration_ms)}
                        </span>
                      </TableCell>

                      {/* Feature value */}
                      {selectedFeature && (
                        <TableCell className="text-right">
                          {selectedFeature in (audioFeatures ?? {}) ? (
                            <FeatureBadge
                              value={Number(sortValue)}
                              featureKey={selectedFeature as AudioFeatureKey}
                            />
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              {formatFieldValue(selectedFeature, sortValue)}
                            </span>
                          )}
                        </TableCell>
                      )}
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </LayoutGroup>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
