import { requireStaffPermission } from "@/lib/rbac";
import { AdminReportsClient, type ReportsRawData } from "@/components/admin/AdminReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const { supabase } = await requireStaffPermission("reports.export");

  const [
    { data: events },
    { data: students },
    { data: regs },
    { data: winners },
    { data: certs },
    { data: notifications },
  ] = await Promise.all([
    supabase.from("events").select("id, title, category, status, date").order("title", { ascending: true }),
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, college_name, department, department_code, course, year_semester, student_identifier, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("registrations")
      .select("id, registration_code, event_id, registration_type, status, checked_in, checked_in_at, created_at, events(title), profiles(full_name, email, department, department_code), teams(name, team_members(id))")
      .order("created_at", { ascending: false }),
    supabase
      .from("results")
      .select("event_id, position, points_awarded, is_locked, created_at, events(title), profiles(full_name, department, department_code)")
      .order("created_at", { ascending: false }),
    supabase
      .from("certificates")
      .select("certificate_code, recipient_name, recipient_department, certificate_type, download_count, verified_count, created_at, events(title)")
      .order("created_at", { ascending: false }),
    supabase
      .from("notifications")
      .select("title, audience_type, channel, status, total_recipients, delivered_count, failed_count, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const rawData: ReportsRawData = {
    events: events ?? [],
    students: (students ?? []).map((s) => ({
      id: s.id,
      full_name: s.full_name,
      email: s.email,
      phone: s.phone,
      college_name: s.college_name,
      department: (s.department_code || s.department || "OTHER").toUpperCase(),
      course: s.course,
      year_semester: s.year_semester,
      student_identifier: s.student_identifier,
      created_at: s.created_at,
    })),
    registrations: (regs ?? []).map((r) => {
      const ev = r.events as { title?: string } | null;
      const p = r.profiles as { full_name?: string; email?: string; department?: string; department_code?: string } | null;
      const t = r.teams as { name?: string; team_members?: Array<{ id: string }> } | null;
      return {
        id: r.id,
        registration_code: r.registration_code,
        event_id: r.event_id,
        event_title: ev?.title || "Event",
        student_name: p?.full_name || "Participant",
        student_email: p?.email || "",
        department: (p?.department_code || p?.department || "OTHER").toUpperCase(),
        registration_type: r.registration_type || "individual",
        team_name: t?.name || "",
        team_members_count: t?.team_members?.length ?? 1,
        status: r.status,
        checked_in: Boolean(r.checked_in),
        checked_in_at: r.checked_in_at,
        created_at: r.created_at,
      };
    }),
    winners: (winners ?? []).map((w) => {
      const ev = w.events as { title?: string } | null;
      const p = w.profiles as { full_name?: string; department?: string; department_code?: string } | null;
      return {
        event_id: w.event_id,
        event_title: ev?.title || "Event",
        student_name: p?.full_name || "Winner",
        department: (p?.department_code || p?.department || "OTHER").toUpperCase(),
        position: w.position,
        points_awarded: w.points_awarded,
        is_locked: Boolean(w.is_locked),
        created_at: w.created_at,
      };
    }),
    certificates: (certs ?? []).map((c) => ({
      certificate_code: c.certificate_code,
      recipient_name: c.recipient_name,
      recipient_department: c.recipient_department,
      event_title: (c.events as { title?: string } | null)?.title || "Technologia 2.0",
      certificate_type: c.certificate_type,
      download_count: c.download_count ?? 0,
      verified_count: c.verified_count ?? 0,
      created_at: c.created_at,
    })),
    notifications: notifications ?? [],
  };

  return <AdminReportsClient data={rawData} />;
}
