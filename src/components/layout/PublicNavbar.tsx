"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";

interface PublicNavbarProps {
  isAuthenticated?: boolean;
  isStaff?: boolean;
}

const NAV_LINKS = [
  { href: "/events", label: "Events" },
  { href: "/schedule", label: "Schedule" },
  { href: "/departments", label: "Departments" },
  { href: "/results", label: "Results" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/committee", label: "Committee" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/gallery", label: "Gallery" },
  { href: "/verify-certificate", label: "Verify" },
];

export function PublicNavbar({ isAuthenticated = false, isStaff = false }: PublicNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#23272B] bg-[#070809]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 gap-4">
        <Link href="/" className="shrink-0 transition-opacity hover:opacity-85">
          <BrandLogo size="sm" priority />
        </Link>

        <nav className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-3 py-2 text-xs font-medium tracking-wide transition-colors",
                  active ? "text-white" : "text-[#9BA3AB] hover:text-white"
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[13px] h-[2px] bg-[#00A859]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden xl:flex items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <Link href={isStaff ? "/admin" : "/dashboard"}>
              <Button size="sm">
                <LayoutDashboard className="h-4 w-4" />
                {isStaff ? "Admin Portal" : "Student Portal"}
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Register</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation"
          className="xl:hidden rounded-lg border border-[#23272B] bg-[#0E1012] p-2 text-[#B8C0C8] hover:border-[#3B4249] hover:text-white"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="xl:hidden border-t border-[#23272B] bg-[#0E1012] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#1A1E22] text-white border-l-2 border-[#00A859]"
                      : "text-[#9BA3AB] hover:bg-[#131619] hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#9BA3AB] hover:bg-[#131619] hover:text-white"
            >
              About
            </Link>
            <Link
              href="/announcements"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#9BA3AB] hover:bg-[#131619] hover:text-white"
            >
              Announcements
            </Link>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#9BA3AB] hover:bg-[#131619] hover:text-white"
            >
              Contact
            </Link>
          </div>

          <div className="flex gap-2 pt-3 border-t border-[#23272B]">
            {isAuthenticated ? (
              <Link
                href={isStaff ? "/admin" : "/dashboard"}
                className="w-full"
                onClick={() => setOpen(false)}
              >
                <Button className="w-full">
                  {isStaff ? "Open Admin Portal" : "Open Student Portal"}
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="flex-1" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register" className="flex-1" onClick={() => setOpen(false)}>
                  <Button className="w-full">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
