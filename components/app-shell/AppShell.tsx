"use client";

import * as React from "react";
import { SlidersHorizontal } from "lucide-react";
import { AppSidebar } from "./AppSidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { WhatIfPanel } from "@/components/what-if/WhatIfPanel";
import type { Session } from "@/lib/auth";
import { useUiStore } from "@/hooks/useUiStore";

export function AppShell({ children, user }: { children: React.ReactNode; user?: Session["user"] }) {
  const uiStore = useUiStore();
  const handleOpenWhatIf = React.useCallback(() => uiStore.openWhatIfPanel(), [uiStore]);

  return (
    <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur-sm">
          <SidebarTrigger className="md:hidden" />
          <div className="hidden md:block" />
          <Button variant="outline" size="sm" onClick={handleOpenWhatIf}>
            <SlidersHorizontal className="size-4" />
            What-If
          </Button>
        </header>
        <main className="flex-1 px-4 pb-24 pt-4 md:px-6 md:pb-8 md:pt-6">{children}</main>
      </SidebarInset>
      <MobileBottomNav />
      <WhatIfPanel />
    </SidebarProvider>
  );
}
