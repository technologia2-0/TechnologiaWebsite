"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function updateHomepageAndPlatformSettingsAction(formData: FormData) {
  const { supabase, user } = await requireStaffPermission("settings.manage");

  await supabase
    .from("homepage_content")
    .update({
      hero_badge: String(formData.get("hero_badge") ?? ""),
      hero_title: String(formData.get("hero_title") ?? ""),
      hero_subtitle: String(formData.get("hero_subtitle") ?? ""),
      hero_description: String(formData.get("hero_description") ?? ""),
      fest_dates_label: String(formData.get("fest_dates_label") ?? ""),
      venue_name: String(formData.get("venue_name") ?? ""),
      countdown_date: String(formData.get("countdown_date") ?? "2026-12-14T09:00:00+05:30"),
      about_title: String(formData.get("about_title") ?? ""),
      about_description: String(formData.get("about_description") ?? ""),
      vision_text: String(formData.get("vision_text") ?? ""),
      mission_text: String(formData.get("mission_text") ?? ""),
      updated_at: new Date().toISOString(),
      updated_by: user.id,
    })
    .eq("id", 1);

  const { data: settingsRow } = await supabase.from("platform_settings").select("id").limit(1).maybeSingle();
  if (settingsRow) {
    await supabase
      .from("platform_settings")
      .update({
        contact_email: String(formData.get("contact_email") ?? ""),
        contact_phone: String(formData.get("contact_phone") ?? ""),
        address: String(formData.get("address") ?? ""),
        updated_at: new Date().toISOString(),
      })
      .eq("id", settingsRow.id);
  }

  await logAuditAction({ action: "UPDATE_SETTINGS_CMS", entity: "homepage_content" });
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/admin/settings");
}

export async function addFaqAction(formData: FormData) {
  const { supabase } = await requireStaffPermission("settings.manage");
  const question = String(formData.get("question") ?? "").trim();
  const answer = String(formData.get("answer") ?? "").trim();
  const category = String(formData.get("category") ?? "General").trim();
  if (!question || !answer) return;

  await supabase.from("faqs").insert({ question, answer, category, is_published: true });
  revalidatePath("/admin/settings");
  revalidatePath("/contact");
}

export async function deleteFaqAction(id: string) {
  const { supabase } = await requireStaffPermission("settings.manage");
  await supabase.from("faqs").delete().eq("id", id);
  revalidatePath("/admin/settings");
  revalidatePath("/contact");
}
