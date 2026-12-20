"use client";

import { useTranslations } from "next-intl";
import { signOut, useSession } from "next-auth/react";
import { LogOut, Music2 } from "lucide-react";
import Image from "next/image";
import { LanguageSwitcher } from "./language-switcher";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Navbar() {
  const { data: session } = useSession();
  const t = useTranslations("nav");

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
            <Music2 className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            SpotiSort
          </span>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-1">
          <LanguageSwitcher />

          {session?.user && (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "gap-2 pl-1"
                )}
              >
                <Avatar className="h-7 w-7">
                  <AvatarImage
                    src={session.user.image ?? undefined}
                    alt={session.user.name ?? "User"}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                    {session.user.name?.[0]?.toUpperCase() ?? "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-sm text-muted-foreground sm:inline max-w-[120px] truncate">
                  {session.user.name}
                </span>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-52 bg-card border-border">
                {/* User info — plain div instead of DropdownMenuLabel to avoid Base UI
                    GroupLabel-without-Group context error */}
                <DropdownMenuGroup>
                  <div className="px-1.5 py-1.5">
                    <p className="text-sm font-medium text-foreground truncate">
                      {session.user.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {session.user.email}
                    </p>
                  </div>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="bg-border" />

                {session.user.image && (
                  <div className="px-2 py-2 flex justify-center">
                    <Image
                      src={session.user.image}
                      alt={session.user.name ?? "Profile"}
                      width={48}
                      height={48}
                      className="rounded-full"
                      unoptimized
                    />
                  </div>
                )}

                <DropdownMenuSeparator className="bg-border" />

                {/* Logout — must be inside DropdownMenuGroup */}
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="gap-2 cursor-pointer"
                    variant="destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    {t("logout")}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
