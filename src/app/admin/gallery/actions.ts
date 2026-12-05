"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission } from "@/lib/rbac";

export async function createGalleryAlbumAction(payload: { title: string; description?: string }) {
  const { supabase } = await requireStaffPermission("gallery.manage");
  const slug = payload.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString(36);
  const { error } = await supabase.from("gallery_albums").insert({
    title: payload.title,
    slug,
    description: payload.description || null,
    is_published: true,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { error: null };
}

export async function addGalleryItemAction(payload: {
  title: string;
  url: string;
  event_name?: string;
  album_id?: string | null;
  description?: string;
}) {
  const { supabase } = await requireStaffPermission("gallery.manage");
  const { error } = await supabase.from("gallery_items").insert({
    title: payload.title,
    url: payload.url,
    event_name: payload.event_name || null,
    album_id: payload.album_id || null,
    description: payload.description || null,
    visibility: "published",
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  revalidatePath("/");
  return { error: null };
}

export async function deleteGalleryItemAction(id: string) {
  const { supabase } = await requireStaffPermission("gallery.manage");
  await supabase.from("gallery_items").delete().eq("id", id);
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  revalidatePath("/");
}
