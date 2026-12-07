"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  LayoutDashboard,
  LayoutGrid,
  MapPin,
  Plus,
  Route,
  Search,
  Ticket,
  TrainFront,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { fetchAdminStats, type AdminStats } from "@/lib/admin";
import { cn } from "@/lib/utils";

export type DashboardRole = "admin" | "operator" | "passenger";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavSection = {
  label?: string;
  items: NavItem[];
};

const accountSection: NavSection = {
  label: "Your account",
  items: [
    { label: "My bookings", href: "/dashboard/passenger", icon: Ticket },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
};

const operatorOperationsSection: NavSection = {
  label: "Operations",
  items: [
    { label: "Dashboard", href: "/dashboard/operator", icon: LayoutDashboard },
    { label: "My trains", href: "/dashboard/operator/trains", icon: TrainFront },
    {
      label: "Add train",
      href: "/dashboard/operator/trains/new",
      icon: Plus,
    },
    { label: "My trips", href: "/dashboard/operator/trips", icon: Route },
    {
      label: "Transactions",
      href: "/dashboard/operator/transactions",
      icon: Wallet,
    },
  ],
};

const operatorAccountSection: NavSection = {
  label: "Your trips",
  items: accountSection.items,
};

const searchSection: NavSection = {
  items: [
    { label: "Search trains", href: "/search", icon: Search },
  ],
};

const sectionsByRole: Record<DashboardRole, NavSection[]> = {
  admin: [
    {
      label: "Administration",
      items: [
        {
          label: "Overview",
          href: "/dashboard/admin",
          icon: LayoutGrid,
        },
        {
          label: "Train approvals",
          href: "/dashboard/admin/train-approvals",
          icon: ClipboardCheck,
        },
        {
          label: "Stations",
          href: "/dashboard/admin/stations",
          icon: MapPin,
        },
        {
          label: "Bookings",
          href: "/dashboard/admin/bookings",
          icon: Ticket,
        },
        {
          label: "My trips",
          href: "/dashboard/admin/trips",
          icon: Route,
        },
        {
          label: "Transactions",
          href: "/dashboard/admin/transactions",
          icon: Wallet,
        },
      ],
    },
    accountSection,
  ],
  operator: [operatorOperationsSection, operatorAccountSection],
  passenger: [
    {
      label: "Your account",
      items: [
        { label: "My trips", href: "/dashboard/passenger/trips", icon: Route },
        {
          label: "My transactions",
          href: "/dashboard/passenger/transactions",
          icon: Wallet,
        },
        {
          label: "Profile",
          href: "/dashboard/passenger/profile",
          icon: UserRound,
        },
      ],
    },
  ],
};

export function Sidebar({
  role,
  onNavigate,
}: {
  role: DashboardRole;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const sections = [...sectionsByRole[role], searchSection];

  useEffect(() => {
    if (role !== "admin") return;
    let active = true;
    fetchAdminStats()
      .then((result) => {
        if (active) setStats(result);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [role]);

  const badgeFor = (href: string) => {
    if (role !== "admin" || !stats) return undefined;
    if (href === "/dashboard/admin/train-approvals") return String(stats.pendingTrains);
    if (href === "/dashboard/admin/bookings") return String(stats.totalBookings);
    return undefined;
  };

  return (
    <nav
      aria-label="Dashboard navigation"
      className="flex h-full flex-col bg-card"
    >
      <Link
        href="/"
        onClick={onNavigate}
        className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-5"
      >
        <span className="flex size-8 items-center justify-center rounded-lg bg-[#15653D] text-white">
          <TrainFront className="size-4.5" aria-hidden />
        </span>
        <span className="font-heading text-base font-semibold tracking-tight text-foreground">
          RailBondhu
        </span>
      </Link>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {sections.map((section, sectionIndex) => (
          <div key={sectionIndex} className={cn(sectionIndex > 0 && "mt-6")}>
            {section.label && (
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {section.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                        active
                          ? "bg-[#15653D]/10 font-medium text-[#15653D]"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden />
                      <span className="flex-1 truncate">{item.label}</span>
                      {badgeFor(item.href) ? (
                        <span className="rounded-full bg-[#15653D]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#15653D]">
                          {badgeFor(item.href)}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
