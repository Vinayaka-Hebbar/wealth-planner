"use client";

import * as React from "react";
import { LogOut, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Session } from "@/lib/auth";
import { signOut } from "@/lib/auth-client";

interface OnboardingHeaderProps {
  user: Session["user"];
}

export function OnboardingHeader({ user }: OnboardingHeaderProps) {
  const handleSignOut = React.useCallback(async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = "/sign-in";
        },
      },
    });
  }, []);

  const displayName = user.name || user.email.split("@")[0];

  return (
    <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between border-b bg-background/80 px-6 py-3 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
          <TrendingUp className="size-4" />
        </div>
        <span className="font-heading font-semibold text-sm">Wealth Planner</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="flex size-6 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <span className="hidden sm:inline font-medium text-foreground">{displayName}</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive"
        >
          <LogOut className="size-3.5" />
          <span>Sign Out</span>
        </Button>
      </div>
    </header>
  );
}
