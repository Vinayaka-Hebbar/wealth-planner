"use client";

import * as React from "react";
import { ChevronDown, FileJson, Loader2, LogOut, TrendingUp } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Session } from "@/lib/auth";
import { signOut } from "@/lib/auth-client";
import { importUserData, type ExportedUserData } from "@/lib/db/data-export.actions";

interface OnboardingHeaderProps {
  user: Session["user"];
}

export function OnboardingHeader({ user }: OnboardingHeaderProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [isImporting, setIsImporting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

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

  const handleFileSelectClick = React.useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFileChange = React.useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsImporting(true);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const content = evt.target?.result as string;
        const parsed = JSON.parse(content) as ExportedUserData;
        if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
          setError("Invalid or unsupported backup file format.");
          setIsImporting(false);
          return;
        }

        const res = await importUserData(parsed);
        if (res.success) {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = "/";
        } else {
          setError(res.error || "Failed to import backup file.");
          setIsImporting(false);
        }
      } catch {
        setError("Failed to parse JSON backup file.");
        setIsImporting(false);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }, []);

  const displayName = user.name || user.email.split("@")[0];
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <>
      {isImporting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md animate-in fade-in-50">
          <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6 shadow-xl text-center max-w-sm">
            <Loader2 className="size-8 animate-spin text-primary" />
            <div className="space-y-1">
              <h3 className="font-semibold text-sm">Restoring Financial Data...</h3>
              <p className="text-xs text-muted-foreground">
                Importing your portfolio accounts, goals, and settings. Please wait a moment.
              </p>
            </div>
          </div>
        </div>
      )}

      <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between border-b bg-background/80 px-6 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
            <TrendingUp className="size-4" />
          </div>
          <span className="font-heading font-semibold text-sm">Wealth Planner</span>
        </div>

        <div className="flex items-center gap-3">
          {error && <span className="text-xs text-destructive font-medium">{error}</span>}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImportFileChange}
            accept=".json"
            className="hidden"
          />

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent transition-colors focus-visible:outline-none">
              <div className="flex size-5 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary text-[10px]">
                {initial}
              </div>
              <span className="font-medium text-foreground">{displayName}</span>
              <ChevronDown className="size-3.5 opacity-60" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" sideOffset={8}>
              <DropdownMenuGroup>
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-2 py-1.5 text-left text-xs">
                    <div className="flex size-7 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                      {initial}
                    </div>
                    <div className="grid flex-1 text-left text-xs leading-tight">
                      <span className="truncate font-semibold">{displayName}</span>
                      <span className="truncate text-muted-foreground">{user.email}</span>
                    </div>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleFileSelectClick} disabled={isImporting} className="cursor-pointer">
                <FileJson className="mr-2 size-4" />
                <span>{isImporting ? "Importing..." : "Import JSON Backup"}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive cursor-pointer">
                <LogOut className="mr-2 size-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
    </>
  );
}
