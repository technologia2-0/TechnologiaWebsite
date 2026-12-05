import { requireStaffPermission } from "@/lib/rbac";
import { AdminCertificatesClient } from "@/components/admin/AdminCertificatesClient";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  const { supabase } = await requireStaffPermission("certificates.manage");

  const [{ data: events }, { data: students }, { data: templates }, { data: certs }] =
    await Promise.all([
      supabase.from("events").select("id, title").order("title", { ascending: true }),
      supabase
        .from("profiles")
        .select("id, full_name, department, department_code")
        .order("full_name", { ascending: true })
        .limit(300),
      supabase.from("certificate_templates").select("*").order("created_at", { ascending: false }),
      supabase
        .from("certificates")
        .select("*, events(title)")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);

  const studentOpts = (students ?? []).map((s) => ({
    id: s.id,
    full_name: s.full_name,
    department_code: (s.department_code || s.department || "CS").toUpperCase(),
  }));

  const certRows = (certs ?? []).map((c) => ({
    id: c.id,
    certificate_code: c.certificate_code,
    certificate_type: c.certificate_type,
    recipient_name: c.recipient_name,
    recipient_department: c.recipient_department,
    position_label: c.position_label,
    event_title: (c.events as { title?: string } | null)?.title || "Technologia 2.0",
    download_count: c.download_count ?? 0,
    verified_count: c.verified_count ?? 0,
    created_at: c.created_at,
  }));

  return (
    <AdminCertificatesClient
      events={events ?? []}
      students={studentOpts}
      templates={templates ?? []}
      certificates={certRows}
    />
  );
}
