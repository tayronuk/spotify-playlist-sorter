"use client";

import { useTranslations } from "next-intl";
import { Navbar } from "@/components/navbar";
import { PlaylistSelector } from "@/components/playlist-selector";
import { SortStepper } from "@/components/sort-stepper";
import { TrackTable } from "@/components/track-table";
import { SaveButton } from "@/components/save-button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function DashboardClient() {
  const t = useTranslations("dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <div className="flex-1 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {/* Two-column layout on large screens */}
          <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
            {/* Left panel: controls */}
            <div className="flex flex-col gap-4 lg:w-[400px] xl:w-[460px] shrink-0">
              {/* Playlist selector */}
              <Card className="p-4 border-border/60 bg-card gap-0">
                <PlaylistSelector />
              </Card>

              {/* Sort configuration */}
              <Card className="p-4 border-border/60 bg-card gap-0">
                <div className="flex flex-col gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      {t("config_title")}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t("config_desc")}
                    </p>
                  </div>
                  <Separator className="bg-border/60" />
                  <SortStepper />
                </div>
              </Card>
            </div>

            {/* Right panel: track table */}
            <div className="flex-1 min-w-0 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">
                  {t("table_title")}
                </h2>
              </div>
              <TrackTable />
            </div>
          </div>
        </div>
      </div>

      <SaveButton />
    </div>
  );
}
