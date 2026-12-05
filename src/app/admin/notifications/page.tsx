import { requireStaffPermission } from "@/lib/rbac";
import { AdminNotificationsClient } from "@/components/admin/AdminNotificationsClient";
import type { NotificationRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const { supabase, roleKey, permissions } = await requireStaffPermission("notifications.create");

  const [{ data: campaigns }, { data: events }, { data: students }] = await Promise.all([
    supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("events").select("id, title").order("title", { ascending: true }),
    supabase
      .from("profiles")
      .select("id, full_name, email")
      .eq("is_active", true)
      .order("full_name", { ascending: true })
      .limit(300),
  ]);

  const canPublish = roleKey === "super_admin" || permissions.includes("notifications.publish");

  return (
    <AdminNotificationsClient
      campaigns={(campaigns ?? []) as NotificationRecord[]}
      events={events ?? []}
      students={students ?? []}
      canPublish={canPublish}
    />
  );
}
