"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function processQrCheckInAction(payload: {
  rawInput: string;
  selectedEventId?: string;
}) {
  const { supabase, user } = await requireStaffPermission("attendance.scan");

  let registrationId = "";
  let registrationCode = "";
  let qrToken = "";

  const trimmed = payload.rawInput.trim();
  if (!trimmed) return { status: "invalid", message: "Empty QR payload." };

  try {
    const parsed = JSON.parse(trimmed);
    registrationId = parsed.registrationId || "";
    registrationCode = parsed.registrationCode || "";
    qrToken = parsed.qrToken || "";
  } catch {
    registrationCode = trimmed;
  }

  let query = supabase
    .from("registrations")
    .select("*, events(id, title), profiles(id, full_name, department_code, email)");

  if (registrationId) {
    query = query.eq("id", registrationId);
  } else if (qrToken) {
    query = query.eq("qr_token", qrToken);
  } else {
    query = query.eq("registration_code", registrationCode);
  }

  const { data: reg, error } = await query.maybeSingle();

  if (error || !reg) {
    return { status: "invalid", message: "Invalid QR / Registration code not found." };
  }

  if (qrToken && reg.qr_token && qrToken !== reg.qr_token) {
    return { status: "invalid", message: "QR security token mismatch." };
  }

  if (payload.selectedEventId && reg.event_id !== payload.selectedEventId) {
    const evTitle = (reg.events as { title?: string } | null)?.title || "another event";
    return {
      status: "invalid",
      message: `Pass belongs to "${evTitle}", not the currently selected event.`,
    };
  }

  if (reg.status !== "approved") {
    return {
      status: "invalid",
      message: `Registration status is "${reg.status}" and cannot be checked in.`,
    };
  }

  // Duplicate check
  const { data: existingAtt } = await supabase
    .from("attendance")
    .select("id, created_at")
    .eq("user_id", reg.user_id)
    .eq("event_id", reg.event_id)
    .maybeSingle();

  const studentName = (reg.profiles as { full_name?: string } | null)?.full_name || "Participant";
  const eventTitle = (reg.events as { title?: string } | null)?.title || "Event";

  if (existingAtt || reg.checked_in) {
    return {
      status: "duplicate",
      message: `Duplicate scan blocked: ${studentName} is already checked in for ${eventTitle}.`,
      studentName,
      eventTitle,
      registrationCode: reg.registration_code,
    };
  }

  const nowIso = new Date().toISOString();
  const { error: attErr } = await supabase.from("attendance").insert({
    user_id: reg.user_id,
    event_id: reg.event_id,
    registration_id: reg.id,
    scanned_by: user.id,
    status: "present",
    is_manual_override: false,
    check_in_method: "qr_scan",
  });

  if (attErr) {
    return { status: "invalid", message: attErr.message };
  }

  await supabase
    .from("registrations")
    .update({ checked_in: true, checked_in_at: nowIso })
    .eq("id", reg.id);

  await logAuditAction({
    action: "QR_CHECK_IN",
    entity: "attendance",
    entityId: reg.id,
    details: { event_id: reg.event_id, student_id: reg.user_id, registration_code: reg.registration_code },
  });

  revalidatePath("/admin/attendance");
  revalidatePath("/admin");
  revalidatePath("/dashboard/registrations");

  return {
    status: "success",
    message: `Checked in ${studentName} for ${eventTitle}!`,
    studentName,
    eventTitle,
    registrationCode: reg.registration_code,
  };
}

export async function manualAttendanceOverrideAction(payload: {
  registrationId: string;
  markPresent: boolean;
  reason: string;
}) {
  const { supabase, user } = await requireStaffPermission("attendance.override");

  if (!payload.reason.trim()) {
    return { error: "Audit reason is required for manual attendance corrections." };
  }

  const { data: reg } = await supabase
    .from("registrations")
    .select("*")
    .eq("id", payload.registrationId)
    .single();

  if (!reg) return { error: "Registration not found." };

  const nowIso = new Date().toISOString();

  if (payload.markPresent) {
    await supabase.from("attendance").upsert(
      {
        user_id: reg.user_id,
        event_id: reg.event_id,
        registration_id: reg.id,
        scanned_by: user.id,
        status: "manual_override",
        is_manual_override: true,
        override_reason: payload.reason.trim(),
        check_in_method: "manual_override",
        updated_at: nowIso,
      },
      { onConflict: "user_id,event_id" }
    );
    await supabase
      .from("registrations")
      .update({ checked_in: true, checked_in_at: nowIso })
      .eq("id", reg.id);
  } else {
    await supabase
      .from("attendance")
      .delete()
      .eq("user_id", reg.user_id)
      .eq("event_id", reg.event_id);
    await supabase
      .from("registrations")
      .update({ checked_in: false, checked_in_at: null })
      .eq("id", reg.id);
  }

  await logAuditAction({
    action: payload.markPresent ? "MANUAL_ATTENDANCE_MARK" : "MANUAL_ATTENDANCE_REVOKE",
    entity: "attendance",
    entityId: reg.id,
    details: { reason: payload.reason, event_id: reg.event_id },
  });

  revalidatePath("/admin/attendance");
  revalidatePath("/admin");
  return { error: null };
}
