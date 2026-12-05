import { requireStaffPermission } from "@/lib/rbac";
import { AdminStudentsClient, type StudentDirectoryRow } from "@/components/admin/AdminStudentsClient";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  const { supabase, roleKey, permissions } = await requireStaffPermission("students.view");

  const [{ data: profiles }, { data: regs }, { data: certs }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, college_name, department, department_code, course, year_semester, student_identifier, is_active, created_at, role_key")
      .order("created_at", { ascending: false }),
    supabase
      .from("registrations")
      .select("user_id, registration_code, status, checked_in, events(title)")
      .neq("status", "cancelled"),
    supabase.from("certificates").select("user_id"),
  ]);

  const regsByUser = new Map<string, StudentDirectoryRow["registrations"]>();
  for (const r of regs ?? []) {
    const list = regsByUser.get(r.user_id) ?? [];
    list.push({
      registration_code: r.registration_code,
      status: r.status,
      checked_in: Boolean(r.checked_in),
      event_title: (r.events as { title?: string } | null)?.title || "Event",
    });
    regsByUser.set(r.user_id, list);
  }

  const certCountByUser = new Map<string, number>();
  for (const c of certs ?? []) {
    certCountByUser.set(c.user_id, (certCountByUser.get(c.user_id) ?? 0) + 1);
  }

  const studentRows: StudentDirectoryRow[] = (profiles ?? []).map((p) => ({
    id: p.id,
    full_name: p.full_name,
    email: p.email,
    phone: p.phone,
    college_name: p.college_name,
    department_code: (p.department_code || p.department || "OTHER").toUpperCase(),
    course: p.course,
    year_semester: p.year_semester,
    student_identifier: p.student_identifier,
    is_active: p.is_active !== false,
    created_at: p.created_at,
    registrations: regsByUser.get(p.id) ?? [],
    certificatesCount: certCountByUser.get(p.id) ?? 0,
  }));

  const canManage = roleKey === "super_admin" || permissions.includes("students.manage");

  return <AdminStudentsClient students={studentRows} canManage={canManage} />;
}
