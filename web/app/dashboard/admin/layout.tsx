import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin dashboard | RailBondhu",
};

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (session.user.role !== "admin") {
    redirect(`/dashboard/${session.user.role ?? "passenger"}`);
  }

  return <DashboardShell role="admin">{children}</DashboardShell>;
}
