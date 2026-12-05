"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function toggleStudentActiveStatusAction(studentId: string, nextActive: boolean) {
  const { supabase } = await requireStaffPermission("students.manage");

  const { error } = await supabase
    .from("profiles")
    .update({ is_active: nextActive, updated_at: new Date().toISOString() })
    .eq("id", studentId);

  if (error) return { error: error.message };

  await logAuditAction({
    action: nextActive ? "ACTIVATE_STUDENT" : "DEACTIVATE_STUDENT",
    entity: "profiles",
    entityId: studentId,
  });

  revalidatePath("/admin/students");
  return { error: null };
}
