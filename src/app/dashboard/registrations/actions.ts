"use server";

import { revalidatePath } from "next/cache";
import crypto from "crypto";
import { createClient } from "@/utils/supabase/server";
import { logAuditAction } from "@/lib/rbac";

export interface TeamMemberInput {
  member_name: string;
  member_email: string;
  member_phone: string;
  department: string;
  roll_number: string;
}

export interface CustomAnswerInput {
  field_id: string;
  field_key: string;
  field_label: string;
  answer_text: string;
  file_url?: string | null;
}

export async function submitEventRegistrationAction(payload: {
  eventId: string;
  mode: "individual" | "team";
  teamName?: string;
  projectTitle?: string;
  problemStatement?: string;
  proposedSolution?: string;
  submissionUrl?: string;
  submissionNotes?: string;
  members?: TeamMemberInput[];
  answers?: CustomAnswerInput[];
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Authentication required to register." };
  }

  // Load event + custom fields
  const [{ data: event, error: evErr }, { data: fields }, { data: profile }] = await Promise.all([
    supabase.from("events").select("*").eq("id", payload.eventId).single(),
    supabase
      .from("event_registration_fields")
      .select("*")
      .eq("event_id", payload.eventId)
      .order("sort_order", { ascending: true }),
    supabase.from("profiles").select("*").eq("id", user.id).single(),
  ]);

  if (evErr || !event) {
    return { error: "Selected event could not be found." };
  }

  // Check event status & deadline
  if (!event.is_registration_open || event.status !== "registration_open") {
    return { error: "Registrations are currently closed for this event." };
  }
  if (event.registration_deadline && new Date(event.registration_deadline).getTime() < Date.now()) {
    return { error: "The registration deadline for this event has passed." };
  }

  // Duplicate check
  const { data: existing } = await supabase
    .from("registrations")
    .select("id, status")
    .eq("user_id", user.id)
    .eq("event_id", event.id)
    .neq("status", "cancelled")
    .maybeSingle();

  if (existing) {
    return { error: "You are already registered for this event." };
  }

  // Capacity check
  if (event.registration_limit && event.registration_limit > 0) {
    const { count } = await supabase
      .from("registrations")
      .select("id", { count: "exact", head: true })
      .eq("event_id", event.id)
      .neq("status", "cancelled")
      .neq("status", "rejected");

    if ((count ?? 0) >= event.registration_limit) {
      return { error: "Registration capacity for this event is full." };
    }
  }

  // Validate registration type & team size
  if (event.registration_type === "individual" && payload.mode === "team") {
    return { error: "This event accepts individual registrations only." };
  }
  if (event.registration_type === "team" && payload.mode === "individual") {
    return { error: "This event requires team registration." };
  }

  const membersList = (payload.members ?? []).filter((m) => m.member_name.trim().length > 0);
  if (payload.mode === "team") {
    if (!payload.teamName || payload.teamName.trim().length < 2) {
      return { error: "Team name is required." };
    }
    const totalTeamCount = 1 + membersList.length; // leader + teammates
    const minSize = Number(event.min_team_size || 1);
    const maxSize = Number(event.max_team_size || 4);
    if (totalTeamCount < minSize || totalTeamCount > maxSize) {
      return {
        error: `Team size must be between ${minSize} and ${maxSize} members (including you as team leader).`,
      };
    }
  }

  // Validate required custom fields
  for (const field of fields ?? []) {
    if (field.is_required) {
      const ans = payload.answers?.find((a) => a.field_key === field.field_key);
      if (!ans || (!ans.answer_text?.trim() && !ans.file_url)) {
        return { error: `Field "${field.label}" is required.` };
      }
    }
  }

  // Create Team if mode === 'team'
  let teamId: string | null = null;
  let teamCode: string | null = null;

  if (payload.mode === "team") {
    teamCode = `TM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const { data: team, error: teamErr } = await supabase
      .from("teams")
      .insert({
        event_id: event.id,
        name: payload.teamName!.trim(),
        team_code: teamCode,
        leader_id: user.id,
        project_title: payload.projectTitle?.trim() || null,
        problem_statement: payload.problemStatement?.trim() || null,
        proposed_solution: payload.proposedSolution?.trim() || null,
        presentation_url: payload.submissionUrl?.trim() || null,
      })
      .select()
      .single();

    if (teamErr || !team) {
      return { error: "Failed to create team record." };
    }
    teamId = team.id;

    const leaderRow = {
      team_id: team.id,
      user_id: user.id,
      member_name: profile?.full_name || user.email || "Team Leader",
      member_email: profile?.email || user.email || null,
      member_phone: profile?.phone || null,
      department: profile?.department_code || profile?.department || null,
      roll_number: profile?.student_identifier || profile?.roll_number || null,
      role_in_team: "leader",
    };

    const memberRows = membersList.map((m) => ({
      team_id: team.id,
      user_id: null,
      member_name: m.member_name.trim(),
      member_email: m.member_email.trim() || null,
      member_phone: m.member_phone.trim() || null,
      department: m.department.trim() || null,
      roll_number: m.roll_number.trim() || null,
      role_in_team: "member",
    }));

    await supabase.from("team_members").insert([leaderRow, ...memberRows]);
  }

  const slugCode = (event.slug || "EVT").slice(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, "X");
  const registrationCode = `T26-${slugCode}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const qrToken = crypto.randomBytes(16).toString("hex");

  const { data: registration, error: regErr } = await supabase
    .from("registrations")
    .insert({
      user_id: user.id,
      event_id: event.id,
      team_id: teamId,
      status: "approved",
      registration_code: registrationCode,
      registration_type: payload.mode,
      qr_token: qrToken,
      submission_url: payload.submissionUrl?.trim() || null,
      submission_notes: payload.submissionNotes?.trim() || null,
    })
    .select()
    .single();

  if (regErr || !registration) {
    return { error: regErr?.message || "Failed to save registration." };
  }

  // Store dynamic form answers
  if (payload.answers && payload.answers.length > 0) {
    await supabase.from("registration_answers").insert(
      payload.answers.map((a) => ({
        registration_id: registration.id,
        field_id: a.field_id || null,
        field_key: a.field_key,
        field_label: a.field_label,
        answer_text: a.answer_text || null,
        file_url: a.file_url || null,
      }))
    );
  }

  // Send confirmation notification
  const { data: notif } = await supabase
    .from("notifications")
    .insert({
      user_id: user.id,
      title: `Registration Confirmed: ${event.title}`,
      message: `Your registration (${registrationCode})${teamCode ? ` for team ${payload.teamName} (${teamCode})` : ""} is confirmed. Present your QR pass at ${event.venue || "the event venue"}.`,
      type: "success",
      audience_type: "individual",
      channel: "in_app",
      status: "sent",
      sent_at: new Date().toISOString(),
      total_recipients: 1,
      delivered_count: 1,
      action_url: "/dashboard/registrations",
    })
    .select()
    .maybeSingle();

  if (notif) {
    await supabase.from("notification_recipients").insert({
      notification_id: notif.id,
      user_id: user.id,
      channel: "in_app",
      delivery_status: "delivered",
      is_read: false,
    });
  }

  await logAuditAction({
    action: "CREATE_REGISTRATION",
    entity: "registrations",
    entityId: registration.id,
    details: { event_id: event.id, mode: payload.mode, registration_code: registrationCode },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/registrations");
  revalidatePath("/admin/registrations");
  return { error: null, registrationCode, teamCode };
}

export async function cancelRegistrationAction(registrationId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase
    .from("registrations")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", registrationId)
    .eq("user_id", user.id);

  if (error) return { error: "Failed to cancel registration." };

  await logAuditAction({
    action: "CANCEL_REGISTRATION",
    entity: "registrations",
    entityId: registrationId,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/registrations");
  revalidatePath("/admin/registrations");
  return { error: null };
}
