import { requireStaffPermission } from "@/lib/rbac";
import { AdminAttendanceClient } from "@/components/admin/AdminAttendanceClient";

export const dynamic = "force-dynamic";

export default async function AdminAttendancePage() {
  const { supabase, roleKey, permissions } = await requireStaffPermission("attendance.scan");

  const [{ data: events }, { data: regs }] = await Promise.all([
    supabase.from("events").select("id, title").order("title", { ascending: true }),
    supabase
      .from("registrations")
      .select("id, registration_code, status, checked_in, checked_in_at, event_id, events(title), profiles(full_name, department_code)")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(300),
  ]);

  const rows = (regs ?? []).map((r) => ({
    id: r.id,
    registration_code: r.registration_code,
    status: r.status,
    checked_in: Boolean(r.checked_in),
    checked_in_at: r.checked_in_at,
    event_id: r.event_id,
    event_title: (r.events as { title?: string } | null)?.title || "Event",
    student_name: (r.profiles as { full_name?: string } | null)?.full_name || "Participant",
    student_dept: ((r.profiles as { department_code?: string } | null)?.department_code || "N/A").toUpperCase(),
  }));

  const canOverride = roleKey === "super_admin" || permissions.includes("attendance.override");

  return (
    <AdminAttendanceClient
      events={events ?? []}
      registrations={rows}
      canOverride={canOverride}
    />
  );
}
