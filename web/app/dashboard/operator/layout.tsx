import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata: Metadata = {
  title: "Operator dashboard | RailBondhu",
};

export default function OperatorDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <DashboardShell role="operator">{children}</DashboardShell>;
}
