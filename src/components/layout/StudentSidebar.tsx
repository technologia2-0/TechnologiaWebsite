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
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { BrandLogo } from "@/components/ui/BrandLogo";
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
    <div className="flex h-full flex-col justify-between bg-[#0A120D] border-r border-[#26372C] p-4">
      <div className="space-y-6">
        <Link href="/" className="block px-2 pt-1">
          <BrandLogo size="sm" />
          <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Student Portal
          </p>
        </Link>

        <div className="rounded-xl border border-[#26372C] bg-[#101B14] p-3">
          <p className="truncate text-sm font-bold text-[#F5F7F5]">{studentName}</p>
          <p className="text-xs text-[#A3ADA5] uppercase">{department} Department</p>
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
                    ? "bg-[#008F52]/20 text-[#39FF88] border border-[#00C853]/50"
                    : "text-[#A3ADA5] hover:bg-[#101B14] hover:text-[#F5F7F5]"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className={cn("h-4 w-4", active && "text-[#39FF88]")} />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[#00C853] px-2 py-0.5 text-[10px] font-bold text-[#050806]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#26372C] pt-4">
        {isStaff && (
          <Link
            href="/admin"
            className="flex items-center justify-between rounded-xl border border-[#00C853]/40 bg-[#008F52]/15 px-3 py-2 text-xs font-semibold text-[#39FF88] hover:bg-[#008F52]/25"
          >
            <span>Switch to Admin Portal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
        <Link
          href="/events"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[#A3ADA5] hover:bg-[#101B14] hover:text-[#F5F7F5]"
        >
          <span>Browse Public Events</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-amber-300 hover:bg-amber-950/30 cursor-pointer"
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
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#26372C] bg-[#0A120D] px-4">
        <Link href="/dashboard">
          <BrandLogo size="sm" />
        </Link>
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <Link href="/dashboard/notifications" className="relative text-[#AEB8B1]">
              <Bell className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#00C853] text-[9px] font-bold text-[#050806]">
                {unreadCount}
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-[#26372C] p-1.5 text-[#AEB8B1]"
            aria-label="Toggle student menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 h-full">{sidebarBody}</div>
          <div className="flex-1 bg-black/70" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  );
}
