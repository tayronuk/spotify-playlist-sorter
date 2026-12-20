"use client";

import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  Waves,
  Flame,
  Zap,
  Radio,
  Volume2,
  MessageSquare,
  Timer,
  Heart,
  Guitar,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Circle,
  Type,
  User,
  Disc,
  Calendar,
  CalendarPlus,
  Clock,
} from "lucide-react";
import { useAppStore } from "@/store/app-store";
import type { AudioFeatureKey, SortDirection, SortKey, TrackFieldKey } from "@/types";

const TRACK_FIELDS: Array<{ key: TrackFieldKey; icon: React.ReactNode }> = [
  { key: "title", icon: <Type className="h-4 w-4" /> },
  { key: "artist", icon: <User className="h-4 w-4" /> },
  { key: "album", icon: <Disc className="h-4 w-4" /> },
  { key: "release_date", icon: <Calendar className="h-4 w-4" /> },
  { key: "added_at", icon: <CalendarPlus className="h-4 w-4" /> },
  { key: "duration", icon: <Clock className="h-4 w-4" /> },
];

const AUDIO_FEATURES: Array<{
  key: AudioFeatureKey;
  labelKey: string;
  descKey: string;
  icon: React.ReactNode;
}> = [
  { key: "energy", labelKey: "feature_energy", descKey: "feature_energy_desc", icon: <Zap className="h-4 w-4" /> },
  { key: "danceability", labelKey: "feature_danceability", descKey: "feature_danceability_desc", icon: <Waves className="h-4 w-4" /> },
  { key: "acousticness", labelKey: "feature_acousticness", descKey: "feature_acousticness_desc", icon: <Guitar className="h-4 w-4" /> },
  { key: "liveness", labelKey: "feature_liveness", descKey: "feature_liveness_desc", icon: <Radio className="h-4 w-4" /> },
  { key: "tempo", labelKey: "feature_tempo", descKey: "feature_tempo_desc", icon: <Timer className="h-4 w-4" /> },
  { key: "loudness", labelKey: "feature_loudness", descKey: "feature_loudness_desc", icon: <Volume2 className="h-4 w-4" /> },
  { key: "valence", labelKey: "feature_valence", descKey: "feature_valence_desc", icon: <Heart className="h-4 w-4" /> },
  { key: "speechiness", labelKey: "feature_speechiness", descKey: "feature_speechiness_desc", icon: <MessageSquare className="h-4 w-4" /> },
  { key: "instrumentalness", labelKey: "feature_instrumentalness", descKey: "feature_instrumentalness_desc", icon: <Flame className="h-4 w-4" /> },
];

interface StepIndicatorProps {
  step: number;
  currentStep: number;
  label: string;
}

function StepIndicator({ step, currentStep, label }: StepIndicatorProps) {
  const isComplete = currentStep > step;
  const isActive = currentStep === step;

  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0 transition-all duration-300 ${
          isComplete
            ? "bg-primary text-primary-foreground"
            : isActive
            ? "bg-primary/20 text-primary border border-primary"
            : "bg-muted text-muted-foreground border border-border"
        }`}
      >
        {isComplete ? <CheckCircle2 className="h-3.5 w-3.5" /> : step}
      </div>
      <span
        className={`text-xs font-medium transition-colors ${
          isActive ? "text-foreground" : isComplete ? "text-primary" : "text-muted-foreground"
        }`}
      >
        {label}
      </span>
    </div>
  );
}

interface OptionCardProps {
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  description: string;
  disabled?: boolean;
}

function OptionCard({ selected, onClick, icon, label, description, disabled }: OptionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative flex items-start gap-3 rounded-xl border p-3 text-left transition-all duration-200 w-full group disabled:opacity-40 disabled:cursor-not-allowed ${
        selected
          ? "border-primary bg-primary/10 shadow-[0_0_0_1px_var(--color-primary)/30]"
          : "border-border/60 bg-card hover:border-primary/40 hover:bg-accent"
      }`}
    >
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
          selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground group-hover:text-foreground"
        }`}
      >
        {icon}
      </div>
      <div className="flex flex-col min-w-0">
        <span
          className={`text-sm font-medium leading-tight ${
            selected ? "text-primary" : "text-foreground"
          }`}
        >
          {label}
        </span>
        <span className="text-xs text-muted-foreground mt-0.5 leading-snug line-clamp-2">
          {description}
        </span>
      </div>
      {selected && (
        <CheckCircle2 className="absolute right-2.5 top-2.5 h-4 w-4 text-primary shrink-0" />
      )}
    </button>
  );
}

export function SortStepper() {
  const t = useTranslations("dashboard");
  const {
    selectedFeature,
    sortDirection,
    setSelectedFeature,
    setSortDirection,
    applySorting,
    tracks,
  } = useAppStore();

  const hasPlaylist = tracks.length > 0;
  const hasFeature = selectedFeature !== null;

  const hasAudioFeatures = tracks.some((item) => item.audioFeatures);

  const handleFeatureSelect = (key: SortKey) => {
    setSelectedFeature(key);
    applySorting();
  };

  const handleDirectionSelect = (dir: SortDirection) => {
    setSortDirection(dir);
    applySorting();
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Step progress */}
      <div className="flex items-center gap-2 flex-wrap">
        <StepIndicator step={1} currentStep={hasPlaylist ? 2 : 1} label={t("step1_title")} />
        <div className="h-px flex-1 bg-border min-w-4 hidden sm:block" />
        <StepIndicator step={2} currentStep={hasFeature ? 3 : hasPlaylist ? 2 : 1} label={t("step2_title")} />
        <div className="h-px flex-1 bg-border min-w-4 hidden sm:block" />
        <StepIndicator step={3} currentStep={hasFeature ? 3 : 1} label={t("step3_title")} />
      </div>

      {/* Step 2: what to sort by */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Circle className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {t("step2_title")}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {TRACK_FIELDS.map((field) => (
            <OptionCard
              key={field.key}
              selected={selectedFeature === field.key}
              onClick={() => handleFeatureSelect(field.key)}
              icon={field.icon}
              label={t(`field_${field.key}`)}
              description={t(`field_${field.key}_desc`)}
              disabled={!hasPlaylist}
            />
          ))}
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          {hasPlaylist && !hasAudioFeatures
            ? t("audio_features_unavailable")
            : t("audio_features_label")}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {AUDIO_FEATURES.map((feature) => (
            <OptionCard
              key={feature.key}
              selected={selectedFeature === feature.key}
              onClick={() => handleFeatureSelect(feature.key)}
              icon={feature.icon}
              label={t(feature.labelKey as Parameters<typeof t>[0])}
              description={t(feature.descKey as Parameters<typeof t>[0])}
              disabled={!hasAudioFeatures}
            />
          ))}
        </div>
      </div>

      {/* Step 3: direction */}
      <AnimatePresence>
        {hasFeature && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-2"
          >
            <div className="flex items-center gap-2">
              <Circle className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t("step3_title")}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <OptionCard
                selected={sortDirection === "high_to_low"}
                onClick={() => handleDirectionSelect("high_to_low")}
                icon={<TrendingDown className="h-4 w-4" />}
                label={t("direction_high_to_low")}
                description={t("direction_high_to_low_desc")}
              />
              <OptionCard
                selected={sortDirection === "low_to_high"}
                onClick={() => handleDirectionSelect("low_to_high")}
                icon={<TrendingUp className="h-4 w-4" />}
                label={t("direction_low_to_high")}
                description={t("direction_low_to_high_desc")}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
