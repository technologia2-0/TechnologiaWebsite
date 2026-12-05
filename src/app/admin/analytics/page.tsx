import { requireStaffPermission } from "@/lib/rbac";
import { AdminAnalyticsClient, type AnalyticsDataset } from "@/components/admin/AdminAnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const { supabase } = await requireStaffPermission("analytics.view");

  const [
    { data: events },
    { data: regs },
    { data: results },
    { data: notifications },
    { data: recipients },
    { data: certificates },
  ] = await Promise.all([
    supabase.from("events").select("id, title, status").order("title", { ascending: true }),
    supabase
      .from("registrations")
      .select("id, event_id, registration_type, status, checked_in, checked_in_at, created_at, events(title), profiles(department_code, department)"),
    supabase
      .from("results")
      .select("event_id, position, points_awarded, events(title), profiles(full_name, department_code, department)"),
    supabase
      .from("notifications")
      .select("id, title, status, total_recipients, delivered_count, failed_count, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("notification_recipients").select("is_read"),
    supabase.from("certificates").select("id, certificate_type, download_count, verified_count"),
  ]);

  const dataset: AnalyticsDataset = {
    events: events ?? [],
    registrations: (regs ?? []).map((r) => {
      const ev = r.events as { title?: string } | null;
      const p = r.profiles as { department_code?: string; department?: string } | null;
      return {
        id: r.id,
        event_id: r.event_id,
        event_title: ev?.title || "Event",
        department: (p?.department_code || p?.department || "OTHER").toUpperCase(),
        registration_type: r.registration_type || "individual",
        status: r.status,
        checked_in: Boolean(r.checked_in),
        checked_in_at: r.checked_in_at,
        created_at: r.created_at,
      };
    }),
    results: (results ?? []).map((r) => {
      const ev = r.events as { title?: string } | null;
      const p = r.profiles as { full_name?: string; department_code?: string; department?: string } | null;
      return {
        event_id: r.event_id,
        event_title: ev?.title || "Event",
        department: (p?.department_code || p?.department || "OTHER").toUpperCase(),
        position: r.position,
        points_awarded: r.points_awarded,
        student_name: p?.full_name || "Winner",
      };
    }),
    notifications: notifications ?? [],
    recipientStats: {
      read: (recipients ?? []).filter((r) => r.is_read).length,
      unread: (recipients ?? []).filter((r) => !r.is_read).length,
    },
    certificates: (certificates ?? []).map((c) => ({
      id: c.id,
      certificate_type: c.certificate_type,
      download_count: c.download_count ?? 0,
      verified_count: c.verified_count ?? 0,
    })),
  };

  return <AdminAnalyticsClient data={dataset} />;
}
