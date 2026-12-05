"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function upsertScheduleAction(payload: {
  id?: string;
  event_id?: string | null;
  title: string;
  day_number: number;
  schedule_date: string;
  start_time: string;
  end_time?: string;
  venue: string;
  coordinator_name?: string;
  status: string;
  notify_participants: boolean;
}) {
  const { supabase, user } = await requireStaffPermission("schedule.manage");

  if (payload.id) {
    const { error } = await supabase
      .from("schedules")
      .update({
        event_id: payload.event_id || null,
        title: payload.title,
        day_number: payload.day_number,
        schedule_date: payload.schedule_date,
        start_time: payload.start_time,
        end_time: payload.end_time || null,
        venue: payload.venue,
        coordinator_name: payload.coordinator_name || null,
        status: payload.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payload.id);

    if (error) return { error: error.message };
    await logAuditAction({ action: "UPDATE_SCHEDULE", entity: "schedules", entityId: payload.id });
  } else {
    const { data, error } = await supabase
      .from("schedules")
      .insert({
        event_id: payload.event_id || null,
        title: payload.title,
        day_number: payload.day_number,
        schedule_date: payload.schedule_date,
        start_time: payload.start_time,
        end_time: payload.end_time || null,
        venue: payload.venue,
        coordinator_name: payload.coordinator_name || null,
        status: payload.status,
      })
      .select()
      .single();

    if (error) return { error: error.message };
    await logAuditAction({ action: "CREATE_SCHEDULE", entity: "schedules", entityId: data?.id });
  }

  // Sync linked event date/time/venue & notify participants when requested
  if (payload.event_id) {
    await supabase
      .from("events")
      .update({
        date: payload.schedule_date,
        time: payload.start_time,
        end_time: payload.end_time || null,
        venue: payload.venue,
      })
      .eq("id", payload.event_id);

    if (payload.notify_participants) {
      const { data: regs } = await supabase
        .from("registrations")
        .select("user_id")
        .eq("event_id", payload.event_id)
        .neq("status", "cancelled");

      const uniqueUsers = Array.from(new Set((regs ?? []).map((r) => r.user_id)));
      if (uniqueUsers.length > 0) {
        const { data: notif } = await supabase
          .from("notifications")
          .insert({
            sender_id: user.id,
            title: `Schedule Update: ${payload.title}`,
            message: `Updated slot: ${payload.schedule_date} at ${payload.start_time} • Venue: ${payload.venue}.`,
            type: "urgent",
            audience_type: "event",
            audience_filter: { value: payload.event_id },
            channel: "in_app",
            status: "sent",
            sent_at: new Date().toISOString(),
            total_recipients: uniqueUsers.length,
            delivered_count: uniqueUsers.length,
            action_url: "/dashboard/schedule",
          })
          .select()
          .maybeSingle();

        if (notif) {
          await supabase.from("notification_recipients").insert(
            uniqueUsers.map((uid) => ({
              notification_id: notif.id,
              user_id: uid,
              channel: "in_app",
              delivery_status: "delivered",
            }))
          );
        }
      }
    }
  }

  revalidatePath("/admin/schedule");
  revalidatePath("/schedule");
  revalidatePath("/dashboard/schedule");
  return { error: null };
}

export async function deleteScheduleAction(id: string) {
  const { supabase } = await requireStaffPermission("schedule.manage");
  await supabase.from("schedules").delete().eq("id", id);
  revalidatePath("/admin/schedule");
  revalidatePath("/schedule");
  revalidatePath("/dashboard/schedule");
}
