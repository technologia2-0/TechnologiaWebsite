import { requireStaffPermission, isStaffProfile } from "@/lib/rbac";
import { AdminHelpdeskClient } from "@/components/admin/AdminHelpdeskClient";
import type { HelpdeskTicketRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminHelpdeskPage() {
  const { supabase } = await requireStaffPermission("helpdesk.manage");
  const [{ data: tickets }, { data: staff }] = await Promise.all([
    supabase.from("helpdesk_tickets").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name, role, role_key").order("full_name", { ascending: true }),
  ]);

  const staffList = (staff ?? [])
    .filter((s) => isStaffProfile(s as never))
    .map((s) => ({ id: s.id, full_name: s.full_name }));

  return (
    <AdminHelpdeskClient
      tickets={(tickets ?? []) as HelpdeskTicketRecord[]}
      staffList={staffList}
    />
  );
}
