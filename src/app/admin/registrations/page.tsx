import { requireStaffPermission } from "@/lib/rbac";
import { AdminRegistrationsClient, type AdminRegRow } from "@/components/admin/AdminRegistrationsClient";

export const dynamic = "force-dynamic";

export default async function AdminRegistrationsPage() {
  const { supabase, roleKey, permissions } = await requireStaffPermission("registrations.view");

  const [{ data: regs }, { data: events }] = await Promise.all([
    supabase
      .from("registrations")
      .select(
        "*, event:events(id, title), profile:profiles(id, full_name, email, phone, department_code, college_name, course, year_semester, student_identifier), team:teams(name, team_code, project_title, problem_statement, proposed_solution, team_members(*)), answers:registration_answers(field_label, field_key, answer_text, file_url)"
      )
      .order("created_at", { ascending: false })
      .limit(500),
    supabase.from("events").select("id, title").order("title", { ascending: true }),
  ]);

  const canManage = roleKey === "super_admin" || permissions.includes("registrations.manage");

  return (
    <AdminRegistrationsClient
      rows={(regs ?? []) as unknown as AdminRegRow[]}
      events={events ?? []}
      canManage={canManage}
    />
  );
}
