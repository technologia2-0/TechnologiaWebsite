import { redirect } from "next/navigation";
import { getAuthProfile } from "@/lib/rbac";
import {
  NotificationsClient,
  type StudentNotificationItem,
} from "@/components/student/NotificationsClient";

export const dynamic = "force-dynamic";

export default async function StudentNotificationsPage() {
  const { supabase, user } = await getAuthProfile();
  if (!user) redirect("/login");

  const { data: recipientRows } = await supabase
    .from("notification_recipients")
    .select("*, notifications(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const items: StudentNotificationItem[] = (recipientRows ?? []).map((r) => {
    const n = r.notifications as {
      title?: string;
      message?: string;
      type?: string;
      created_at?: string;
      action_url?: string;
    } | null;
    return {
      recipientId: r.id,
      title: n?.title || "Notification",
      message: n?.message || "",
      type: n?.type || "info",
      isRead: Boolean(r.is_read),
      createdAt: n?.created_at || r.created_at,
      actionUrl: n?.action_url ?? null,
    };
  });

  return <NotificationsClient items={items} />;
}
