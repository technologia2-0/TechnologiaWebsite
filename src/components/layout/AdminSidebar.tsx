"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  Users,
  BellRing,
  QrCode,
  Trophy,
  BarChart3,
  Award,
  UserCheck,
  Sparkles,
  Image as ImageIcon,
  Clock,
  PieChart,
  FileSpreadsheet,
  CheckSquare,
  LifeBuoy,
  ShieldCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";
import type { StaffRoleKey } from "@/types/database";

interface AdminSidebarProps {
  staffName: string;
  roleKey: StaffRoleKey;
  permissions: string[];
}

export function AdminSidebar({ staffName, roleKey, permissions }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const can = (perm?: string) =>
    !perm || roleKey === "super_admin" || permissions.includes(perm);

  const navGroups = [
    {
      label: "Command",
      items: [
        { href: "/admin", label: "Overview", icon: LayoutDashboard, perm: "overview.view" },
        { href: "/admin/events", label: "Events", icon: CalendarDays, perm: "events.view" },
        { href: "/admin/registrations", label: "Registrations", icon: Ticket, perm: "registrations.view" },
        { href: "/admin/students", label: "Students", icon: Users, perm: "students.view" },
        { href: "/admin/attendance", label: "Attendance QR", icon: QrCode, perm: "attendance.scan" },
      ],
    },
    {
      label: "Comms & Scoring",
      items: [
        { href: "/admin/notifications", label: "Notifications", icon: BellRing, perm: "notifications.create" },
        { href: "/admin/results", label: "Results & PR", icon: Trophy, perm: "results.edit" },
        { href: "/admin/leaderboard", label: "Leaderboard", icon: BarChart3, perm: "results.edit" },
        { href: "/admin/certificates", label: "Certificates", icon: Award, perm: "certificates.manage" },
      ],
    },
    {
      label: "Operations & CMS",
      items: [
        { href: "/admin/schedule", label: "Schedule", icon: Clock, perm: "schedule.manage" },
        { href: "/admin/committee", label: "Committee", icon: UserCheck, perm: "committee.manage" },
        { href: "/admin/sponsors", label: "Sponsors", icon: Sparkles, perm: "sponsors.manage" },
        { href: "/admin/gallery", label: "Gallery", icon: ImageIcon, perm: "gallery.manage" },
        { href: "/admin/tasks", label: "Tasks", icon: CheckSquare, perm: "tasks.manage" },
        { href: "/admin/helpdesk", label: "Helpdesk", icon: LifeBuoy, perm: "helpdesk.manage" },
      ],
    },
    {
      label: "Intelligence & System",
      items: [
        { href: "/admin/analytics", label: "Analytics", icon: PieChart, perm: "analytics.view" },
        { href: "/admin/reports", label: "Reports & Export", icon: FileSpreadsheet, perm: "reports.export" },
        { href: "/admin/roles", label: "Roles & RBAC", icon: ShieldCheck, perm: "roles.manage" },
        { href: "/admin/settings", label: "Settings & CMS", icon: Settings, perm: "settings.manage" },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0E1012] border-r border-[#23272B] p-4 overflow-y-auto">
      <div className="space-y-5">
        <Link href="/admin" className="block px-2 pt-1">
          <BrandLogo size="sm" />
          <p className="mt-1.5 text-[10px] uppercase tracking-[0.18em] text-[#9BA3AB] font-medium">
            Admin Operations
          </p>
        </Link>

        <div className="rounded-xl border border-[#23272B] bg-[#131619] px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-[#F5F6F7]">{staffName}</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#00A859]">
            {roleKey.replace(/_/g, " ")}
          </p>
        </div>

        <nav className="space-y-5">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((i) => can(i.perm));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label} className="space-y-1">
                <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#687078]">
                  {group.label}
                </p>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                        active
                          ? "bg-[#1A1E22] text-white border-l-2 border-[#00A859]"
                          : "text-[#9BA3AB] hover:bg-[#131619] hover:text-white"
                      )}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", active && "text-[#00A859]")} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-[#23272B] pt-4">
        <Link
          href="/"
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#9BA3AB] hover:bg-[#131619] hover:text-white"
        >
          <span>Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-950/30 cursor-pointer"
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
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      <div className="lg:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#23272B] bg-[#0E1012] px-4">
        <Link href="/admin">
          <BrandLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg border border-[#23272B] p-1.5 text-[#B8C0C8]"
          aria-label="Toggle admin sidebar"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/70" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  );
}
