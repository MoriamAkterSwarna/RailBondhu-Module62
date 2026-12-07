import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign up | RailBondhu",
  description: "Create a RailBondhu account as a passenger, operator or admin.",
};

export default function SignUpPage() {
  return <AuthForm mode="signup" />;
}
