"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";
import { PR_POINTS_MAP, isDepartmentTrophyEligible } from "@/lib/constants";

export async function assignWinnerAction(payload: {
  eventId: string;
  userId: string;
  position: "first" | "second" | "third";
  scoreMetric?: string;
  remarks?: string;
}) {
  const { supabase, user } = await requireStaffPermission("results.edit");

  const points = PR_POINTS_MAP[payload.position] ?? 0;

  const { data: studentProfile } = await supabase
    .from("profiles")
    .select("department, department_code, full_name")
    .eq("id", payload.userId)
    .single();

  const deptCode = (
    studentProfile?.department_code ||
    studentProfile?.department ||
    "OTHER"
  ).toUpperCase();

  const eligible = isDepartmentTrophyEligible(deptCode);

  const { data: resultRow, error } = await supabase
    .from("results")
    .upsert(
      {
        event_id: payload.eventId,
        user_id: payload.userId,
        position: payload.position,
        points_awarded: points,
        score_metric: payload.scoreMetric?.trim() || null,
        remarks: payload.remarks?.trim() || null,
        verified_by: user.id,
        is_locked: false,
      },
      { onConflict: "event_id,user_id" }
    )
    .select()
    .single();

  if (error || !resultRow) {
    return { error: error?.message || "Failed to save winner." };
  }

  // Sync pr_points record
  await supabase.from("pr_points").delete().eq("result_id", resultRow.id);
  await supabase.from("pr_points").insert({
    event_id: payload.eventId,
    result_id: resultRow.id,
    user_id: payload.userId,
    department_code: deptCode,
    points,
    reason: `${payload.position.toUpperCase()} Prize`,
    is_department_eligible: eligible,
    awarded_by: user.id,
  });

  await logAuditAction({
    action: "ASSIGN_WINNER",
    entity: "results",
    entityId: resultRow.id,
    details: {
      event_id: payload.eventId,
      user_id: payload.userId,
      position: payload.position,
      points,
      department: deptCode,
      trophy_eligible: eligible,
    },
  });

  revalidatePath("/admin/results");
  revalidatePath("/admin/leaderboard");
  return { error: null };
}

export async function lockEventResultsAction(eventId: string) {
  const { supabase, user } = await requireStaffPermission("results.publish");

  const { error } = await supabase
    .from("results")
    .update({ is_locked: true, verified_by: user.id })
    .eq("event_id", eventId);

  if (error) return { error: error.message };

  await supabase
    .from("events")
    .update({ result_status: "published", status: "completed" })
    .eq("id", eventId);

  await logAuditAction({
    action: "LOCK_EVENT_RESULTS",
    entity: "events",
    entityId: eventId,
  });

  revalidatePath("/admin/results");
  revalidatePath("/admin/leaderboard");
  revalidatePath("/results");
  revalidatePath("/leaderboard");
  return { error: null };
}

export async function deleteResultAction(resultId: string) {
  const { supabase } = await requireStaffPermission("results.edit");
  await supabase.from("pr_points").delete().eq("result_id", resultId);
  const { error } = await supabase.from("results").delete().eq("id", resultId);
  if (error) return { error: error.message };

  await logAuditAction({
    action: "DELETE_RESULT",
    entity: "results",
    entityId: resultId,
  });

  revalidatePath("/admin/results");
  revalidatePath("/admin/leaderboard");
  return { error: null };
}

export async function toggleLeaderboardPublishAction(publish: boolean, currentDay: number) {
  const { supabase } = await requireStaffPermission("results.publish");

  const { data: existing } = await supabase.from("platform_settings").select("id").limit(1).maybeSingle();
  if (existing) {
    await supabase
      .from("platform_settings")
      .update({
        leaderboard_published: publish,
        current_fest_day: currentDay,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
  }

  await logAuditAction({
    action: publish ? "PUBLISH_LEADERBOARD" : "HIDE_LEADERBOARD",
    entity: "platform_settings",
    details: { current_fest_day: currentDay },
  });

  revalidatePath("/admin/leaderboard");
  revalidatePath("/leaderboard");
  return { error: null };
}
