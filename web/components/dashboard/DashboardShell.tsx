"use client";

import { useState, type ReactNode } from "react";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Sidebar, type DashboardRole } from "./Sidebar";

const roleNames: Record<DashboardRole, string> = {
  admin: "Administrator",
  operator: "Operator",
  passenger: "Passenger",
};

export function DashboardShell({
  children,
  role: fixedRole,
  defaultRole = "passenger",
}: {
  children: ReactNode;
  role?: DashboardRole;
  defaultRole?: DashboardRole;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const role: DashboardRole = fixedRole ?? session?.user.role ?? defaultRole;

  return (
    <div className="flex min-h-svh bg-background">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-border transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar role={role} onNavigate={() => setSidebarOpen(false)} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Open sidebar"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </Button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              Dashboard
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {roleNames[role]} workspace
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Notifications"
          >
            <Bell className="size-4.5" aria-hidden />
          </Button>

          <span
            aria-label={session?.user.name ?? "RailBondhu user"}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#15653D]/10 text-xs font-semibold text-[#15653D]"
          >
            {(session?.user.name ?? "RB").slice(0, 2).toUpperCase()}
          </span>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </div>
      </div>
    </div>
  );
}
