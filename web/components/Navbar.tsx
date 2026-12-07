"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu } from "@base-ui/react/menu";
import { ChevronDown, LayoutDashboard, LogOut } from "lucide-react";
import { TrainFront } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { label: "Search trains", href: "/search" },
  { label: "Popular routes", href: "#" },
  { label: "How it works", href: "#" },
  { label: "Help", href: "#" },
] as const;

const menuItemClassName =
  "flex cursor-default items-center gap-2.5 rounded-md px-3 py-2 text-sm text-foreground outline-none select-none data-highlighted:bg-muted";

export function Navbar() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#15653D] text-white">
            <TrainFront className="size-4.5" aria-hidden />
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight text-foreground">
            RailBondhu
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-7 md:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <Menu.Root>
              <Menu.Trigger
                aria-label="Open user menu"
                className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-2.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-[#15653D]/30"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-[#15653D] text-[11px] font-semibold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden max-w-24 truncate sm:block">
                  {user.name}
                </span>
                <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden />
              </Menu.Trigger>

              <Menu.Portal>
                <Menu.Positioner sideOffset={10} align="end" className="z-50 outline-none">
                  <Menu.Popup className="w-64 origin-[var(--transform-origin)] rounded-xl border border-border bg-card p-1.5 shadow-[0_18px_50px_-16px_rgba(0,0,0,0.25)] outline-none transition-[scale,opacity] duration-100 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
                    <div className="flex items-center gap-3 px-3 py-2.5">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#15653D]/10 text-xs font-semibold text-[#15653D]">
                        {user.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-foreground">
                          {user.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {user.email}
                        </span>
                      </span>
                    </div>

                    <div className="mx-3 mb-2 mt-1 w-fit rounded-full bg-[#15653D]/10 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#15653D]">
                      {user.role ?? "passenger"}
                    </div>

                    <Menu.Separator className="mx-1 my-1 h-px bg-border" />

                    <Menu.Item className={menuItemClassName} render={<Link href={`/dashboard/${user.role ?? "passenger"}`} />} nativeButton={false}>
                      <LayoutDashboard className="size-4 text-muted-foreground" aria-hidden />
                      Dashboard
                    </Menu.Item>

                    <Menu.Separator className="mx-1 my-1 h-px bg-border" />

                    <Menu.Item className={menuItemClassName} onClick={handleSignOut}>
                      <LogOut className="size-4 text-muted-foreground" aria-hidden />
                      Log out
                    </Menu.Item>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-foreground transition-colors hover:text-muted-foreground"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className={buttonVariants({
                  variant: "outline",
                  className:
                    "h-9 rounded-md border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted",
                })}
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
