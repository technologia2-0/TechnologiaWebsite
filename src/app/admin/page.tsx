import Link from "next/link";
import {
  Users,
  Ticket,
  CalendarDays,
  CheckCircle2,
  QrCode,
  Sparkles,
  BellRing,
  Activity,
  Clock,
  ArrowRight,
} from "lucide-react";
import { requireStaffPermission } from "@/lib/rbac";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const { supabase } = await requireStaffPermission("overview.view");

  const [
    { count: studentsCount },
    { data: registrations },
    { data: events },
    { count: attendanceCount },
    { count: sponsorsCount },
    { count: notificationsCount },
    { data: auditLogs },
    { data: schedules },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role_key", "student"),
    supabase
      .from("registrations")
      .select("id, status, event_id, events(title), profiles(department_code, department)")
      .neq("status", "cancelled"),
    supabase.from("events").select("id, title, status, date, time, venue"),
    supabase.from("attendance").select("id", { count: "exact", head: true }).eq("status", "present"),
    supabase.from("sponsors").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("notifications").select("id", { count: "exact", head: true }),
    supabase
      .from("audit_logs")
      .select("id, action, entity, created_at, profiles(full_name)")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("schedules")
      .select("*")
      .order("schedule_date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(5),
  ]);

  const regs = registrations ?? [];
  const evList = events ?? [];
  const totalRegs = regs.length;
  const attendancePct =
    totalRegs > 0 ? Math.round(((attendanceCount ?? 0) / totalRegs) * 100) : 0;

  const activeEvents = evList.filter((e) =>
    ["registration_open", "live", "upcoming"].includes(e.status)
  ).length;
  const completedEvents = evList.filter((e) => e.status === "completed").length;

  // Group registrations by event & department using real DB rows
  const regsByEvent = new Map<string, number>();
  const regsByDept = new Map<string, number>();
  for (const r of regs) {
    const evTitle = (r.events as { title?: string } | null)?.title ?? "Other";
    regsByEvent.set(evTitle, (regsByEvent.get(evTitle) ?? 0) + 1);

    const prof = r.profiles as { department_code?: string; department?: string } | null;
    const dept = (prof?.department_code || prof?.department || "OTHER").toUpperCase();
    regsByDept.set(dept, (regsByDept.get(dept) ?? 0) + 1);
  }

  const kpis = [
    { label: "Total Students", value: studentsCount ?? 0, icon: Users, href: "/admin/students" },
    { label: "Total Registrations", value: totalRegs, icon: Ticket, href: "/admin/registrations" },
    { label: "Attendance Rate", value: `${attendancePct}%`, icon: QrCode, href: "/admin/attendance" },
    { label: "Active Events", value: activeEvents, icon: CalendarDays, href: "/admin/events" },
    { label: "Completed Events", value: completedEvents, icon: CheckCircle2, href: "/admin/results" },
    { label: "Active Sponsors", value: sponsorsCount ?? 0, icon: Sparkles, href: "/admin/sponsors" },
    { label: "Notifications Created", value: notificationsCount ?? 0, icon: BellRing, href: "/admin/notifications" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#23272B] pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            TECHNOLOGIA 2.0 • CENTRAL COMMAND
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Operations Overview
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/analytics"
            className="rounded-xl border border-[#23272B] bg-[#0E1012] px-4 py-2 text-xs font-semibold text-white hover:border-[#00A859]"
          >
            Interactive Analytics →
          </Link>
          <Link
            href="/admin/reports"
            className="rounded-xl bg-[#00A859] px-4 py-2 text-xs font-semibold text-white hover:bg-[#00A85E]"
          >
            Download Reports →
          </Link>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="rounded-2xl border border-[#23272B] bg-[#131619] p-4 hover:border-[#00A859]/60 transition-colors"
            >
              <div className="flex items-center justify-between text-[#9BA3AB]">
                <span className="text-[11px] font-semibold">{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#00A859]" />
              </div>
              <p className="mt-2 font-mono text-2xl font-black text-white">{kpi.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Breakdown Rows */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Registrations by Event</h2>
            <Link href="/admin/events" className="text-xs text-[#00A859] hover:underline">
              Manage Events →
            </Link>
          </div>
          {regsByEvent.size === 0 ? (
            <p className="text-sm text-[#9BA3AB]">No registrations recorded in the database yet.</p>
          ) : (
            <div className="space-y-3">
              {Array.from(regsByEvent.entries()).map(([title, count]) => {
                const pct = totalRegs > 0 ? Math.round((count / totalRegs) * 100) : 0;
                return (
                  <div key={title} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-white">{title}</span>
                      <span className="font-mono text-[#9BA3AB]">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#0E1012] overflow-hidden">
                      <div className="h-full bg-[#00A859]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Department-wise Registrations</h2>
            <Link href="/admin/students" className="text-xs text-[#00A859] hover:underline">
              Student Directory →
            </Link>
          </div>
          {regsByDept.size === 0 ? (
            <p className="text-sm text-[#9BA3AB]">No departmental registration data yet.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {Array.from(regsByDept.entries()).map(([dept, count]) => (
                <div key={dept} className="rounded-xl border border-[#23272B] bg-[#0E1012] p-3.5">
                  <p className="text-xs font-bold text-[#00A859]">{dept}</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-white">{count}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activities + Upcoming Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#00A859]" /> Recent Audited Activities
          </h2>
          {!auditLogs || auditLogs.length === 0 ? (
            <p className="text-sm text-[#9BA3AB]">No audited activities logged yet.</p>
          ) : (
            <div className="space-y-2.5">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-xl border border-[#23272B] bg-[#0E1012] px-4 py-2.5 text-xs"
                >
                  <div>
                    <Badge variant="outline" className="mr-2 font-mono">
                      {log.action}
                    </Badge>
                    <span className="text-zinc-300">{log.entity}</span>
                    <span className="text-[#687078] ml-2">
                      by {(log.profiles as { full_name?: string } | null)?.full_name || "System"}
                    </span>
                  </div>
                  <span className="text-[#687078]">
                    {new Date(log.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#00A859]" /> Upcoming Schedule
            </h2>
            <Link href="/admin/schedule" className="text-xs text-[#00A859] hover:underline flex items-center gap-1">
              Edit <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {!schedules || schedules.length === 0 ? (
            <p className="text-sm text-[#9BA3AB]">
              No schedule slots created yet. Add slots in /admin/schedule.
            </p>
          ) : (
            <div className="space-y-2.5">
              {schedules.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-[#23272B] bg-[#0E1012] px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">{s.title}</p>
                    <p className="text-[#9BA3AB]">{s.venue}</p>
                  </div>
                  <div className="text-right font-mono text-zinc-300">
                    <div>{s.schedule_date}</div>
                    <div className="text-[#00A859]">{s.start_time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
