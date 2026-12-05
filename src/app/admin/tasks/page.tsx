import { requireStaffPermission, isStaffProfile } from "@/lib/rbac";
import { AdminTasksClient } from "@/components/admin/AdminTasksClient";
import type { TaskRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminTasksPage() {
  const { supabase } = await requireStaffPermission("tasks.manage");
  const [{ data: tasks }, { data: staff }, { data: events }] = await Promise.all([
    supabase.from("tasks").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name, role, role_key").order("full_name", { ascending: true }),
    supabase.from("events").select("id, title").order("title", { ascending: true }),
  ]);

  const staffList = (staff ?? [])
    .filter((s) => isStaffProfile(s as never))
    .map((s) => ({ id: s.id, full_name: s.full_name }));

  return (
    <AdminTasksClient
      tasks={(tasks ?? []) as TaskRecord[]}
      staffList={staffList}
      events={events ?? []}
    />
  );
}
