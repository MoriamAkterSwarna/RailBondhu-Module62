"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, ShieldCheck, TrainFront, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const roles = [
  {
    value: "passenger",
    label: "Passenger",
    description: "Book tickets and track trips",
    icon: UserRound,
  },
  {
    value: "operator",
    label: "Operator",
    description: "Run trains and schedules",
    icon: TrainFront,
  },
  {
    value: "admin",
    label: "Admin",
    description: "Manage the whole platform",
    icon: ShieldCheck,
  },
] as const;

type Role = (typeof roles)[number]["value"];

const inputClassName =
  "h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const isSignUp = mode === "signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<Role>("passenger");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    const result = isSignUp
      ? await authClient.signUp.email({ name, email, password, role })
      : await authClient.signIn.email({ email, password });
    setPending(false);

    if (result.error) {
      setError(result.error.message ?? "Something went wrong. Please try again.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_70px_-30px_rgba(0,0,0,0.35)] lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-[#0E4A2B] p-10 text-white lg:flex">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[#2E9C64]/40 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full bg-[#15653D]/70 blur-3xl"
          />

          <Link href="/" className="relative flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
              <TrainFront className="size-5" aria-hidden />
            </span>
            <span className="text-lg font-semibold tracking-tight">RailBondhu</span>
          </Link>

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
              Bangladesh Railway
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight">
              {isSignUp ? "Your journey starts here." : "Welcome back aboard."}
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              {isSignUp
                ? "One account for booking tickets, running services and keeping the network on track."
                : "Sign in to pick up where you left off — from your next ticket to your next departure."}
            </p>
          </div>

          <ul className="relative grid gap-3">
            {roles.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.value} className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">{item.label}</span>
                    <span className="block text-xs text-white/65">
                      {item.description}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-14">
          <div className="mx-auto w-full max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#15653D] lg:hidden"
            >
              <TrainFront className="size-4" aria-hidden />
              RailBondhu
            </Link>

            <h2 className="mt-6 text-2xl font-semibold tracking-tight text-foreground lg:mt-0">
              {isSignUp ? "Create an account" : "Log in to RailBondhu"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {isSignUp
                ? "Fill in the details below to get started."
                : "Enter your email and password to continue."}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              {isSignUp && (
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Full name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    className={inputClassName}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClassName}
                />
              </div>

              {isSignUp && (
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-sm font-medium text-foreground"
                  >
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Repeat your password"
                    className={inputClassName}
                  />
                </div>
              )}

              {isSignUp && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-foreground">
                    Sign up as
                  </legend>
                  <div className="grid grid-cols-3 gap-2">
                    {roles.map((item) => {
                      const Icon = item.icon;
                      const selected = role === item.value;
                      return (
                        <label
                          key={item.value}
                          className={cn(
                            "flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-center transition-colors",
                            selected
                              ? "border-[#15653D] bg-[#15653D]/5 ring-1 ring-[#15653D]"
                              : "border-border hover:border-[#15653D]/40 hover:bg-muted/50",
                          )}
                        >
                          <input
                            type="radio"
                            name="role"
                            value={item.value}
                            checked={selected}
                            onChange={() => setRole(item.value)}
                            className="sr-only"
                          />
                          <Icon
                            className={cn(
                              "size-5",
                              selected ? "text-[#15653D]" : "text-muted-foreground",
                            )}
                            aria-hidden
                          />
                          <span className="text-xs font-medium text-foreground">
                            {item.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {roles.find((item) => item.value === role)?.description}
                  </p>
                </fieldset>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={pending}
                className="h-11 w-full gap-2 rounded-lg bg-[#15653D] text-sm font-semibold text-white hover:bg-[#15653D]/90"
              >
                {pending
                  ? "Please wait..."
                  : isSignUp
                    ? "Create account"
                    : "Log in"}
                {!pending && <ArrowRight className="size-4" aria-hidden />}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {isSignUp ? "Already have an account?" : "New to RailBondhu?"}{" "}
              <Link
                href={isSignUp ? "/login" : "/signup"}
                className="font-medium text-[#15653D] hover:underline"
              >
                {isSignUp ? "Log in" : "Create an account"}
              </Link>
            </p>

            {!isSignUp && (
              <div className="mt-8 border-t border-border pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  One platform, three roles
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                  {roles.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.value} className="flex items-center gap-2">
                        <Icon
                          className="size-4 shrink-0 text-[#15653D]"
                          aria-hidden
                        />
                        <span className="text-xs text-muted-foreground">
                          {item.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
