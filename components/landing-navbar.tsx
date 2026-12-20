"use client";

import { useTranslations } from "next-intl";
import { signIn } from "next-auth/react";
import { Music2 } from "lucide-react";
import { LanguageSwitcher } from "./language-switcher";
import { Button } from "@/components/ui/button";

export function LandingNavbar() {
  const t = useTranslations("nav");

  return (
    <header className="fixed top-0 z-50 w-full border-b border-border/20 bg-background/50 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
            <Music2 className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            SpotiSort
          </span>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button
            size="sm"
            variant="outline"
            onClick={() => signIn("spotify", { callbackUrl: "/dashboard" })}
            className="border-primary/40 text-primary hover:bg-primary/10 hover:border-primary"
          >
            {t("login")}
          </Button>
        </div>
      </div>
    </header>
  );
}
