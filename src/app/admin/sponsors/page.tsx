import { requireStaffPermission } from "@/lib/rbac";
import { AdminSponsorsClient } from "@/components/admin/AdminSponsorsClient";
import type { SponsorRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSponsorsPage() {
  const { supabase } = await requireStaffPermission("sponsors.manage");
  const { data } = await supabase.from("sponsors").select("*").order("priority", { ascending: true });
  return <AdminSponsorsClient sponsors={(data ?? []) as SponsorRecord[]} />;
}
