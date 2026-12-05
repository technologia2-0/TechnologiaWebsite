import { requireStaffPermission } from "@/lib/rbac";
import { AdminGalleryClient } from "@/components/admin/AdminGalleryClient";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const { supabase } = await requireStaffPermission("gallery.manage");
  const [{ data: albums }, { data: items }] = await Promise.all([
    supabase.from("gallery_albums").select("id, title").order("created_at", { ascending: false }),
    supabase.from("gallery_items").select("id, title, url, event_name").order("created_at", { ascending: false }).limit(60),
  ]);
  return <AdminGalleryClient albums={albums ?? []} items={items ?? []} />;
}
