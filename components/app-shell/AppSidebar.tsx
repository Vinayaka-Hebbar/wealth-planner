"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wallet2 } from "lucide-react";
import { NAV_LINKS } from "./NavLinks";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { Session } from "@/lib/auth";
import { Disclaimer } from "./Disclaimer";
import { UserMenu } from "./UserMenu";

export function AppSidebar({ user }: { user?: Session["user"] }) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <Wallet2 className="size-5 shrink-0 text-primary" />
          <span className="truncate text-sm font-semibold group-data-[collapsible=icon]:hidden">
            Wealth Planner
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_LINKS.map((item) => {
                const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={isActive}
                      tooltip={item.label}
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Disclaimer className="px-2 group-data-[collapsible=icon]:hidden" />
        <UserMenu user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
