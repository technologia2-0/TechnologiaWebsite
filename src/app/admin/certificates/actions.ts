"use server";

import { revalidatePath } from "next/cache";
import crypto from "crypto";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function createCertificateTemplateAction(payload: {
  name: string;
  certificate_type: "participation" | "winner" | "special_recognition" | "coordinator";
  title_text: string;
  subtitle_text: string;
  body_template: string;
  background_url?: string;
}) {
  const { supabase } = await requireStaffPermission("certificates.manage");

  const { error } = await supabase.from("certificate_templates").insert({
    name: payload.name,
    certificate_type: payload.certificate_type,
    title_text: payload.title_text,
    subtitle_text: payload.subtitle_text,
    body_template: payload.body_template,
    background_url: payload.background_url || null,
  });

  if (error) return { error: error.message };
  revalidatePath("/admin/certificates");
  return { error: null };
}

export async function issueSingleCertificateAction(payload: {
  userId: string;
  eventId: string;
  certificateType: "participation" | "winner" | "special_recognition" | "coordinator";
  templateId?: string | null;
  positionLabel?: string;
}) {
  const { supabase, user } = await requireStaffPermission("certificates.manage");

  const [{ data: profile }, { data: event }] = await Promise.all([
    supabase.from("profiles").select("full_name, department, department_code").eq("id", payload.userId).single(),
    supabase.from("events").select("title").eq("id", payload.eventId).single(),
  ]);

  if (!profile || !event) return { error: "Student or event not found." };

  const certificateCode = `CERT-T2-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const qrHash = crypto.randomBytes(16).toString("hex");

  const { data: cert, error } = await supabase
    .from("certificates")
    .insert({
      user_id: payload.userId,
      event_id: payload.eventId,
      certificate_type: payload.certificateType,
      certificate_code: certificateCode,
      qr_hash: qrHash,
      template_id: payload.templateId || null,
      recipient_name: profile.full_name,
      recipient_department: (profile.department_code || profile.department || "CS").toUpperCase(),
      position_label: payload.positionLabel?.trim() || null,
      issued_by: user.id,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // Notify student
  const { data: notif } = await supabase
    .from("notifications")
    .insert({
      user_id: payload.userId,
      sender_id: user.id,
      title: `Certificate Ready: ${event.title}`,
      message: `Your ${payload.certificateType.replace("_", " ")} certificate (${certificateCode}) is available for download.`,
      type: "success",
      audience_type: "individual",
      channel: "in_app",
      status: "sent",
      sent_at: new Date().toISOString(),
      total_recipients: 1,
      delivered_count: 1,
      action_url: "/dashboard/certificates",
    })
    .select()
    .maybeSingle();

  if (notif) {
    await supabase.from("notification_recipients").insert({
      notification_id: notif.id,
      user_id: payload.userId,
      channel: "in_app",
      delivery_status: "delivered",
    });
  }

  await logAuditAction({
    action: "ISSUE_CERTIFICATE",
    entity: "certificates",
    entityId: cert?.id,
    details: { certificate_code: certificateCode, event_id: payload.eventId, user_id: payload.userId },
  });

  revalidatePath("/admin/certificates");
  revalidatePath("/dashboard/certificates");
  return { error: null, certificateCode };
}

export async function bulkGenerateCertificatesAction(payload: {
  eventId: string;
  mode: "checked_in_participation" | "event_winners";
  templateId?: string | null;
}) {
  const { supabase, user } = await requireStaffPermission("certificates.manage");

  let issuedCount = 0;

  if (payload.mode === "checked_in_participation") {
    const { data: regs } = await supabase
      .from("registrations")
      .select("id, user_id, profiles(full_name, department, department_code)")
      .eq("event_id", payload.eventId)
      .eq("checked_in", true);

    const { data: existing } = await supabase
      .from("certificates")
      .select("user_id")
      .eq("event_id", payload.eventId)
      .eq("certificate_type", "participation");
    const existingSet = new Set((existing ?? []).map((e) => e.user_id));

    const toInsert = (regs ?? [])
      .filter((r) => !existingSet.has(r.user_id))
      .map((r) => {
        const p = r.profiles as { full_name?: string; department?: string; department_code?: string } | null;
        return {
          user_id: r.user_id,
          event_id: payload.eventId,
          registration_id: r.id,
          certificate_type: "participation",
          certificate_code: `CERT-T2-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
          qr_hash: crypto.randomBytes(16).toString("hex"),
          template_id: payload.templateId || null,
          recipient_name: p?.full_name || "Participant",
          recipient_department: (p?.department_code || p?.department || "CS").toUpperCase(),
          issued_by: user.id,
        };
      });

    if (toInsert.length > 0) {
      const { error } = await supabase.from("certificates").insert(toInsert);
      if (error) return { error: error.message, issuedCount: 0 };
      issuedCount = toInsert.length;
    }
  } else {
    const { data: results } = await supabase
      .from("results")
      .select("user_id, position, profiles(full_name, department, department_code)")
      .eq("event_id", payload.eventId);

    const { data: existing } = await supabase
      .from("certificates")
      .select("user_id")
      .eq("event_id", payload.eventId)
      .eq("certificate_type", "winner");
    const existingSet = new Set((existing ?? []).map((e) => e.user_id));

    const toInsert = (results ?? [])
      .filter((r) => !existingSet.has(r.user_id))
      .map((r) => {
        const p = r.profiles as { full_name?: string; department?: string; department_code?: string } | null;
        return {
          user_id: r.user_id,
          event_id: payload.eventId,
          certificate_type: "winner",
          certificate_code: `CERT-T2-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
          qr_hash: crypto.randomBytes(16).toString("hex"),
          template_id: payload.templateId || null,
          recipient_name: p?.full_name || "Winner",
          recipient_department: (p?.department_code || p?.department || "CS").toUpperCase(),
          position_label: `${String(r.position).toUpperCase()} PRIZE`,
          issued_by: user.id,
        };
      });

    if (toInsert.length > 0) {
      const { error } = await supabase.from("certificates").insert(toInsert);
      if (error) return { error: error.message, issuedCount: 0 };
      issuedCount = toInsert.length;
    }
  }

  await logAuditAction({
    action: "BULK_GENERATE_CERTIFICATES",
    entity: "certificates",
    entityId: payload.eventId,
    details: { mode: payload.mode, issuedCount },
  });

  revalidatePath("/admin/certificates");
  revalidatePath("/dashboard/certificates");
  return { error: null, issuedCount };
}
