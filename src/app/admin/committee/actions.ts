"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function upsertCommitteeMemberAction(payload: {
  id?: string;
  name: string;
  designation: string;
  team_group: string;
  department: string;
  year?: string;
  email?: string;
  phone?: string;
  linkedin_url?: string;
  github_url?: string;
  image_url?: string;
  description?: string;
  priority?: number;
  is_active: boolean;
}) {
  const { supabase } = await requireStaffPermission("committee.manage");

  const row = {
    name: payload.name,
    designation: payload.designation,
    team_group: payload.team_group,
    department: payload.department,
    year: payload.year || null,
    email: payload.email || null,
    phone: payload.phone || null,
    linkedin_url: payload.linkedin_url || null,
    github_url: payload.github_url || null,
    image_url: payload.image_url || null,
    description: payload.description || null,
    priority: Number(payload.priority ?? 0),
    is_active: payload.is_active,
    visibility: payload.is_active ? "published" : "hidden",
  };

  if (payload.id) {
    const { error } = await supabase.from("committee_members").update(row).eq("id", payload.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("committee_members").insert(row);
    if (error) return { error: error.message };
  }

  await logAuditAction({ action: "UPSERT_COMMITTEE_MEMBER", entity: "committee_members", details: { name: payload.name } });
  revalidatePath("/admin/committee");
  revalidatePath("/committee");
  revalidatePath("/");
  return { error: null };
}

export async function deleteCommitteeMemberAction(id: string) {
  const { supabase } = await requireStaffPermission("committee.manage");
  await supabase.from("committee_members").delete().eq("id", id);
  revalidatePath("/admin/committee");
  revalidatePath("/committee");
}
