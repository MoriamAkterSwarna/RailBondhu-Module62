import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Log in | RailBondhu",
  description: "Log in to your RailBondhu account.",
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
