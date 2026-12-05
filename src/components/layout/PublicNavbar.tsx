"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Shield, LayoutDashboard, LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
    <header className="sticky top-0 z-40 border-b border-[#303030]/80 bg-[#090909]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C62828]/60 bg-gradient-to-br from-[#C62828]/30 to-[#8B0000]/20 text-[#EF4444] shadow-[0_0_16px_rgba(198,40,40,0.25)] transition-transform group-hover:scale-105">
            <Shield className="h-5 w-5" />
          </div>
          <div className="leading-none">
            <span className="block font-[family-name:var(--font-space-grotesk)] text-base font-extrabold tracking-wider text-white">
              TECHNOLOGIA <span className="text-[#C62828]">2.0</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A1A1AA]">
              Avengers: Doomsday
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors",
                  active
                    ? "bg-[#C62828]/15 text-white border border-[#C62828]/50"
                    : "text-[#A1A1AA] hover:text-white hover:bg-white/5"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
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
                  <LogIn className="h-4 w-4" /> Sign In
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
          className="lg:hidden rounded-lg border border-[#303030] p-2 text-zinc-300 hover:border-[#C62828] hover:text-white"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#303030] bg-[#151515] px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  pathname === item.href
                    ? "bg-[#C62828]/20 text-white border border-[#C62828]/50"
                    : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#A1A1AA] hover:bg-white/5 hover:text-white"
            >
              About
            </Link>
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#A1A1AA] hover:bg-white/5 hover:text-white"
            >
              Contact
            </Link>
          </div>

          <div className="flex gap-2 pt-3 border-t border-[#303030]">
            {isAuthenticated ? (
              <Link href={isStaff ? "/admin" : "/dashboard"} className="w-full" onClick={() => setOpen(false)}>
                <Button className="w-full">{isStaff ? "Open Admin Portal" : "Open Student Portal"}</Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="flex-1" onClick={() => setOpen(false)}>
                  <Button variant="outline" className="w-full">Sign In</Button>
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
