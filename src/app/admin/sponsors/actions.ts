"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function upsertSponsorAction(payload: {
  id?: string;
  name: string;
  logo_url: string;
  website_url?: string;
  description?: string;
  category: string;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  status: string;
  is_public: boolean;
}) {
  const { supabase } = await requireStaffPermission("sponsors.manage");

  const row = {
    name: payload.name,
    logo_url: payload.logo_url || "/globe.svg",
    website_url: payload.website_url || null,
    description: payload.description || null,
    category: payload.category,
    contact_name: payload.contact_name || null,
    contact_email: payload.contact_email || null,
    contact_phone: payload.contact_phone || null,
    status: payload.status,
    is_public: payload.is_public,
  };

  if (payload.id) {
    const { error } = await supabase.from("sponsors").update(row).eq("id", payload.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("sponsors").insert(row);
    if (error) return { error: error.message };
  }

  await logAuditAction({ action: "UPSERT_SPONSOR", entity: "sponsors", details: { name: payload.name } });
  revalidatePath("/admin/sponsors");
  revalidatePath("/sponsors");
  revalidatePath("/");
  return { error: null };
}

export async function deleteSponsorAction(id: string) {
  const { supabase } = await requireStaffPermission("sponsors.manage");
  await supabase.from("sponsors").delete().eq("id", id);
  revalidatePath("/admin/sponsors");
  revalidatePath("/sponsors");
  revalidatePath("/");
}
