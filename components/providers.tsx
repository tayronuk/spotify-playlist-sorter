"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast:
              "bg-card border-border text-foreground",
            title: "text-foreground font-semibold",
            description: "text-muted-foreground",
            success: "border-primary/30",
            error: "border-destructive/30",
          },
        }}
      />
    </SessionProvider>
  );
}
