import { requireStaffPermission } from "@/lib/rbac";
import { AdminResultsClient } from "@/components/admin/AdminResultsClient";

export const dynamic = "force-dynamic";

export default async function AdminResultsPage() {
  const { supabase, roleKey, permissions } = await requireStaffPermission("results.edit");

  const [{ data: events }, { data: regs }, { data: results }] = await Promise.all([
    supabase.from("events").select("id, title, result_status").order("title", { ascending: true }),
    supabase
      .from("registrations")
      .select("user_id, event_id, registration_code, profiles(full_name, department_code, department)")
      .eq("status", "approved"),
    supabase
      .from("results")
      .select("*, events(title), profiles(full_name, department_code, department)")
      .order("created_at", { ascending: false }),
  ]);

  const participants = (regs ?? []).map((r) => {
    const p = r.profiles as { full_name?: string; department_code?: string; department?: string } | null;
    return {
      user_id: r.user_id,
      event_id: r.event_id,
      full_name: p?.full_name || "Participant",
      department_code: (p?.department_code || p?.department || "OTHER").toUpperCase(),
      registration_code: r.registration_code,
    };
  });

  const resultRows = (results ?? []).map((r) => {
    const p = r.profiles as { full_name?: string; department_code?: string; department?: string } | null;
    const e = r.events as { title?: string } | null;
    return {
      id: r.id,
      event_id: r.event_id,
      event_title: e?.title || "Event",
      user_id: r.user_id,
      student_name: p?.full_name || "Participant",
      department_code: (p?.department_code || p?.department || "OTHER").toUpperCase(),
      position: r.position,
      points_awarded: r.points_awarded,
      score_metric: r.score_metric,
      is_locked: Boolean(r.is_locked),
    };
  });

  const canPublish = roleKey === "super_admin" || permissions.includes("results.publish");

  return (
    <AdminResultsClient
      events={events ?? []}
      participants={participants}
      results={resultRows}
      canPublish={canPublish}
    />
  );
}
