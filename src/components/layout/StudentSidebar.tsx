"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Ticket,
  Bell,
  Calendar,
  Award,
  User,
  LogOut,
  Shield,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { cn } from "@/lib/utils";

interface StudentSidebarProps {
  studentName: string;
  department: string;
  unreadCount: number;
  isStaff?: boolean;
}

export function StudentSidebar({
  studentName,
  department,
  unreadCount,
  isStaff = false,
}: StudentSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/registrations", label: "Registrations & QR", icon: Ticket },
    {
      href: "/dashboard/notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { href: "/dashboard/schedule", label: "My Schedule", icon: Calendar },
    { href: "/dashboard/certificates", label: "Certificates", icon: Award },
    { href: "/dashboard/profile", label: "Profile & Support", icon: User },
  ];

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-[#151515] border-r border-[#303030] p-4">
      <div className="space-y-6">
        <Link href="/" className="flex items-center gap-3 px-2 pt-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C62828]/60 bg-[#C62828]/15 text-[#C62828]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <p className="font-[family-name:var(--font-space-grotesk)] text-sm font-extrabold tracking-wider text-white">
              TECHNOLOGIA <span className="text-[#C62828]">2.0</span>
            </p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#A1A1AA]">
              Student Portal
            </p>
          </div>
        </Link>

        <div className="rounded-xl border border-[#303030] bg-[#1D1D1D] p-3">
          <p className="truncate text-sm font-bold text-white">{studentName}</p>
          <p className="text-xs text-[#A1A1AA] uppercase">{department} Department</p>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#C62828]/20 text-white border border-[#C62828]/50"
                    : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className={cn("h-4 w-4", active && "text-[#C62828]")} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[#C62828] px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#303030] pt-4">
        {isStaff && (
          <Link
            href="/admin"
            className="flex items-center justify-between rounded-xl border border-[#C62828]/40 bg-[#C62828]/10 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-[#C62828]/20"
          >
            <span>Switch to Admin Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
        <Link
          href="/events"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#A1A1AA] hover:bg-white/5 hover:text-white"
        >
          <span>Browse Public Events</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-red-400 hover:bg-[#8B0000]/20 cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-68 shrink-0">
        <div className="sticky top-0 h-screen">
          {sidebarBody}
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#303030] bg-[#151515] px-4">
        <Link href="/dashboard" className="font-[family-name:var(--font-space-grotesk)] text-sm font-extrabold text-white">
          TECHNOLOGIA <span className="text-[#C62828]">2.0</span>
        </Link>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <Link href="/dashboard/notifications" className="relative text-zinc-300">
              <Bell className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C62828] text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-[#303030] p-1.5 text-zinc-300"
            aria-label="Toggle student menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 h-full">
            {sidebarBody}
          </div>
          <div className="flex-1 bg-black/70" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  );
}
