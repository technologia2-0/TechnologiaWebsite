"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export async function updateStudentProfileAction(
  _prevState: { error: string | null; success: string | null },
  formData: FormData
): Promise<{ error: string | null; success: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized", success: null };

  const full_name = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const college_name = String(formData.get("college_name") ?? "").trim();
  const department = String(formData.get("department") ?? "CS").trim();
  const course = String(formData.get("course") ?? "").trim();
  const year_semester = String(formData.get("year_semester") ?? "").trim();
  const student_identifier = String(formData.get("student_identifier") ?? "").trim();

  if (full_name.length < 2) {
    return { error: "Full name is required.", success: null };
  }

  const deptEnum = ["cs", "it", "ds", "other"].includes(department.toLowerCase())
    ? department.toLowerCase()
    : "other";

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name,
      phone: phone || null,
      college_name: college_name || null,
      department: deptEnum,
      department_code: department.toUpperCase(),
      course: course || null,
      year_semester: year_semester || null,
      student_identifier: student_identifier || null,
      roll_number: student_identifier || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message, success: null };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  return { error: null, success: "Profile updated successfully." };
}
