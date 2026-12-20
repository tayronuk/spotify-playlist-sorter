"use client";

import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Save, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/app-store";

export function SaveButton() {
  const t = useTranslations("dashboard");
  const tToast = useTranslations("toast");
  const { data: session } = useSession();

  const {
    selectedPlaylist,
    sortedTracks,
    isSorted,
    saving,
    setSaving,
    setTracks,
  } = useAppStore();

  const canSave = isSorted && selectedPlaylist && sortedTracks.length > 0;

  const handleSave = async () => {
    if (!canSave || !session?.accessToken) return;

    if (session.error === "RefreshAccessTokenError") {
      toast.error(tToast("token_expired"), {
        description: tToast("token_expired_desc"),
      });
      return;
    }

    setSaving(true);

    try {
      // Filter out any tracks that somehow lack a URI before sending to Spotify
      const uris = sortedTracks
        .map((item) => item.track.uri)
        .filter((uri): uri is string => !!uri);

      const response = await fetch("/api/spotify/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          playlistId: selectedPlaylist.id,
          uris,
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        if (data.error === "TokenExpired") {
          toast.error(tToast("token_expired"), {
            description: tToast("token_expired_desc"),
          });
          return;
        }
        throw new Error(data.error ?? "Failed to save");
      }

      setTracks(sortedTracks);

      toast.success(tToast("save_success"), {
        description: tToast("save_success_desc"),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      toast.error(tToast("save_error"), {
        description: message || tToast("save_error_desc"),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{
        y: canSave ? 0 : 8,
        opacity: canSave ? 1 : 0.5,
      }}
      transition={{ duration: 0.2 }}
      className="sticky bottom-0 z-40 flex items-center justify-between gap-4 border-t border-border/60 bg-background/95 backdrop-blur-xl px-4 py-3 sm:px-6"
    >
      <div className="flex flex-col">
        <span className="text-xs font-medium text-muted-foreground">
          {canSave
            ? t("unsaved_changes", { count: sortedTracks.length })
            : t("no_changes")}
        </span>
        {selectedPlaylist && (
          <span className="text-xs text-muted-foreground/60 truncate max-w-[200px]">
            {selectedPlaylist.name ?? "Playlist"}
          </span>
        )}
      </div>

      <Button
        size="lg"
        onClick={handleSave}
        disabled={!canSave || saving}
        className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-lg hover:shadow-primary/25 transition-all duration-200 min-w-[140px] disabled:opacity-50"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("saving")}
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            {t("save_button")}
          </>
        )}
      </Button>
    </motion.div>
  );
}
