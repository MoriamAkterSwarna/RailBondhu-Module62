import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Passenger dashboard | RailBondhu",
};

export default function PassengerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <DashboardShell role="passenger">{children}</DashboardShell>;
}
