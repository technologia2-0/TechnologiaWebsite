"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";
import { notificationSchema } from "@/lib/validators";

async function dispatchEmailIfConfigured(toEmail: string, title: string, message: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY not configured for email delivery" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || "Technologia 2.0 <noreply@technologia.edu>",
        to: [toEmail],
        subject: `[Technologia 2.0] ${title}`,
        text: message,
      }),
    });
    if (!res.ok) {
      const txt = await res.text();
      return { ok: false, error: `Email API error: ${txt.slice(0, 120)}` };
    }
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Email dispatch failed" };
  }
}

export async function createNotificationCampaignAction(payload: {
  title: string;
  message: string;
  type: "info" | "urgent" | "success";
  audience_type: "all" | "department" | "event" | "registered" | "individual";
  audience_value?: string;
  channel: "in_app" | "email" | "both";
  mode: "send_now" | "schedule" | "draft";
  scheduled_for?: string;
}) {
  const perm = payload.mode === "send_now" ? "notifications.publish" : "notifications.create";
  const { supabase, user } = await requireStaffPermission(perm);

  const parsed = notificationSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid notification fields." };
  }

  // Resolve target recipients
  let targetProfiles: Array<{ id: string; email: string | null }> = [];

  if (payload.audience_type === "all") {
    const { data } = await supabase.from("profiles").select("id, email").eq("is_active", true);
    targetProfiles = data ?? [];
  } else if (payload.audience_type === "department") {
    const dept = (payload.audience_value || "CS").toUpperCase();
    const { data } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("department_code", dept)
      .eq("is_active", true);
    targetProfiles = data ?? [];
  } else if (payload.audience_type === "event" || payload.audience_type === "registered") {
    const { data } = await supabase
      .from("registrations")
      .select("user_id, profiles(id, email)")
      .eq("event_id", payload.audience_value || "")
      .neq("status", "cancelled");
    const unique = new Map<string, { id: string; email: string | null }>();
    for (const r of data ?? []) {
      const p = r.profiles as { id?: string; email?: string | null } | null;
      if (p?.id) unique.set(p.id, { id: p.id, email: p.email ?? null });
    }
    targetProfiles = Array.from(unique.values());
  } else if (payload.audience_type === "individual" && payload.audience_value) {
    const { data } = await supabase
      .from("profiles")
      .select("id, email")
      .eq("id", payload.audience_value)
      .maybeSingle();
    if (data) targetProfiles = [data];
  }

  const status =
    payload.mode === "draft"
      ? "draft"
      : payload.mode === "schedule"
      ? "scheduled"
      : "sent";

  const { data: campaign, error: campErr } = await supabase
    .from("notifications")
    .insert({
      user_id: payload.audience_type === "individual" ? payload.audience_value || null : null,
      sender_id: user.id,
      title: parsed.data.title,
      message: parsed.data.message,
      type: parsed.data.type,
      audience_type: parsed.data.audience_type,
      audience_filter: { value: payload.audience_value || null },
      channel: parsed.data.channel,
      status,
      scheduled_for: payload.mode === "schedule" && payload.scheduled_for ? payload.scheduled_for : null,
      sent_at: payload.mode === "send_now" ? new Date().toISOString() : null,
      total_recipients: targetProfiles.length,
      delivered_count: 0,
      failed_count: 0,
    })
    .select()
    .single();

  if (campErr || !campaign) {
    return { error: campErr?.message || "Failed to create notification." };
  }

  let delivered = 0;
  let failed = 0;

  if (payload.mode === "send_now" && targetProfiles.length > 0) {
    const recipientRows: Array<{
      notification_id: string;
      user_id: string;
      channel: string;
      delivery_status: string;
      error_message: string | null;
    }> = [];

    for (const target of targetProfiles) {
      if (payload.channel === "in_app" || payload.channel === "both") {
        recipientRows.push({
          notification_id: campaign.id,
          user_id: target.id,
          channel: "in_app",
          delivery_status: "delivered",
          error_message: null,
        });
        delivered += 1;
      }

      if (payload.channel === "email" || payload.channel === "both") {
        if (!target.email) {
          recipientRows.push({
            notification_id: campaign.id,
            user_id: target.id,
            channel: "email",
            delivery_status: "failed",
            error_message: "Missing recipient email",
          });
          failed += 1;
        } else {
          const emailRes = await dispatchEmailIfConfigured(
            target.email,
            parsed.data.title,
            parsed.data.message
          );
          recipientRows.push({
            notification_id: campaign.id,
            user_id: target.id,
            channel: "email",
            delivery_status: emailRes.ok ? "delivered" : "failed",
            error_message: emailRes.error,
          });
          if (emailRes.ok) delivered += 1;
          else failed += 1;
        }
      }
    }

    if (recipientRows.length > 0) {
      await supabase.from("notification_recipients").insert(recipientRows);
    }

    await supabase
      .from("notifications")
      .update({
        delivered_count: delivered,
        failed_count: failed,
        status: failed > 0 && delivered === 0 ? "failed" : failed > 0 ? "partial" : "sent",
      })
      .eq("id", campaign.id);
  }

  await logAuditAction({
    action: "CREATE_NOTIFICATION",
    entity: "notifications",
    entityId: campaign.id,
    details: { mode: payload.mode, audience: payload.audience_type, recipients: targetProfiles.length },
  });

  revalidatePath("/admin/notifications");
  revalidatePath("/dashboard/notifications");
  return { error: null, totalRecipients: targetProfiles.length, delivered, failed };
}

export async function retryFailedNotificationAction(notificationId: string) {
  const { supabase } = await requireStaffPermission("notifications.publish");

  const { data: campaign } = await supabase
    .from("notifications")
    .select("*")
    .eq("id", notificationId)
    .single();
  if (!campaign) return { error: "Campaign not found." };

  const { data: failedRows } = await supabase
    .from("notification_recipients")
    .select("*, profiles(email)")
    .eq("notification_id", notificationId)
    .eq("delivery_status", "failed");

  let retriedSuccess = 0;
  for (const row of failedRows ?? []) {
    const email = (row.profiles as { email?: string | null } | null)?.email;
    if (row.channel === "email" && email) {
      const res = await dispatchEmailIfConfigured(email, campaign.title, campaign.message);
      await supabase
        .from("notification_recipients")
        .update({
          delivery_status: res.ok ? "delivered" : "failed",
          error_message: res.error,
          retry_count: (row.retry_count ?? 0) + 1,
        })
        .eq("id", row.id);
      if (res.ok) retriedSuccess += 1;
    }
  }

  if (retriedSuccess > 0) {
    await supabase
      .from("notifications")
      .update({
        delivered_count: (campaign.delivered_count ?? 0) + retriedSuccess,
        failed_count: Math.max(0, (campaign.failed_count ?? 0) - retriedSuccess),
      })
      .eq("id", notificationId);
  }

  revalidatePath("/admin/notifications");
  return { error: null, retriedSuccess };
}
