"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function updateRegistrationStatusAction(payload: {
  registrationId: string;
  status: "approved" | "rejected" | "cancelled";
  reason?: string;
}) {
  const { supabase, user } = await requireStaffPermission("registrations.manage");

  const { data: reg } = await supabase
    .from("registrations")
    .select("id, user_id, registration_code, events(title)")
    .eq("id", payload.registrationId)
    .single();

  if (!reg) return { error: "Registration not found." };

  const { error } = await supabase
    .from("registrations")
    .update({
      status: payload.status,
      rejection_reason: payload.status === "rejected" ? payload.reason || null : null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", payload.registrationId);

  if (error) return { error: error.message };

  const evTitle = (reg.events as { title?: string } | null)?.title || "Event";
  if (payload.status === "rejected" || payload.status === "approved") {
    const { data: notif } = await supabase
      .from("notifications")
      .insert({
        user_id: reg.user_id,
        sender_id: user.id,
        title: `Registration ${payload.status === "approved" ? "Approved" : "Rejected"}: ${evTitle}`,
        message:
          payload.status === "approved"
            ? `Your registration (${reg.registration_code}) is confirmed.`
            : `Your registration (${reg.registration_code}) was rejected.${payload.reason ? ` Reason: ${payload.reason}` : ""}`,
        type: payload.status === "approved" ? "success" : "urgent",
        audience_type: "individual",
        channel: "in_app",
        status: "sent",
        sent_at: new Date().toISOString(),
        total_recipients: 1,
        delivered_count: 1,
      })
      .select()
      .maybeSingle();

    if (notif) {
      await supabase.from("notification_recipients").insert({
        notification_id: notif.id,
        user_id: reg.user_id,
        channel: "in_app",
        delivery_status: "delivered",
      });
    }
  }

  await logAuditAction({
    action: `REGISTRATION_${payload.status.toUpperCase()}`,
    entity: "registrations",
    entityId: payload.registrationId,
    details: { reason: payload.reason },
  });

  revalidatePath("/admin/registrations");
  revalidatePath("/dashboard/registrations");
  return { error: null };
}
