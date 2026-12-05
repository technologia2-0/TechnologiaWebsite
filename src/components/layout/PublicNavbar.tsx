"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, LayoutDashboard, LogIn } from "lucide-react";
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
    <header className="sticky top-0 z-40 border-b border-[#26372C] bg-[#050806]/85 backdrop-blur-xl shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 gap-4">
        <Link href="/" className="shrink-0 transition-opacity hover:opacity-90">
          <BrandLogo size="sm" priority />
        </Link>

        <nav className="hidden xl:flex items-center gap-0.5">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-lg px-2.5 py-1.5 text-xs font-semibold tracking-wide transition-colors",
                  active
                    ? "text-[#39FF88] bg-[#101B14] border border-[#00C853]/45"
                    : "text-[#A3ADA5] hover:text-[#F5F7F5] hover:bg-[#101B14]/70"
                )}
              >
                {item.label}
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
          className="xl:hidden rounded-lg border border-[#26372C] bg-[#101B14] p-2 text-[#AEB8B1] hover:border-[#00C853] hover:text-[#F5F7F5]"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="xl:hidden overflow-hidden border-t border-[#26372C] bg-[#0A120D]/95 backdrop-blur-xl px-4 py-4 space-y-3"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {NAV_LINKS.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#008F52]/20 text-[#39FF88] border border-[#00C853]/50"
                        : "text-[#A3ADA5] hover:bg-[#101B14] hover:text-[#F5F7F5]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/about"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#A3ADA5] hover:bg-[#101B14] hover:text-[#F5F7F5]"
              >
                About
              </Link>
              <Link
                href="/announcements"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#A3ADA5] hover:bg-[#101B14] hover:text-[#F5F7F5]"
              >
                Announcements
              </Link>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#A3ADA5] hover:bg-[#101B14] hover:text-[#F5F7F5]"
              >
                Contact
              </Link>
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#26372C]">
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
