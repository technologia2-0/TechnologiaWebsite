import { requireStaffPermission } from "@/lib/rbac";
import { AdminCommitteeClient } from "@/components/admin/AdminCommitteeClient";
import type { CommitteeMemberRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminCommitteePage() {
  const { supabase } = await requireStaffPermission("committee.manage");
  const { data } = await supabase.from("committee_members").select("*").order("priority", { ascending: true });
  return <AdminCommitteeClient members={(data ?? []) as CommitteeMemberRecord[]} />;
}
