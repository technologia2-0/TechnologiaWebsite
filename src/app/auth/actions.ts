"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { registerStudentSchema } from "@/lib/validators";
import { isStaffProfile } from "@/lib/rbac";

export async function loginAction(
  _prevState: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = String(formData.get("next") ?? "").trim();

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: error.message };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Authentication failed. Please try again." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, role_key, is_active")
    .eq("id", user.id)
    .single();

  if (profile?.is_active === false) {
    await supabase.auth.signOut();
    return { error: "Your account has been deactivated. Contact the Technologia Helpdesk." };
  }

  revalidatePath("/", "layout");

  if (nextPath && nextPath.startsWith("/")) {
    redirect(nextPath);
  }

  if (isStaffProfile(profile)) {
    redirect("/admin");
  }

  redirect("/dashboard");
}

export async function registerAction(
  _prevState: { error: string | null; message: string | null },
  formData: FormData
): Promise<{ error: string | null; message: string | null }> {
  const parsed = registerStudentSchema.safeParse({
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    college_name: formData.get("college_name"),
    department: formData.get("department"),
    course: formData.get("course"),
    year_semester: formData.get("year_semester"),
    student_identifier: formData.get("student_identifier") || undefined,
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
      message: null,
    };
  }

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=/dashboard`,
      data: {
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
        college_name: parsed.data.college_name,
        department: parsed.data.department,
        course: parsed.data.course,
        year_semester: parsed.data.year_semester,
        student_identifier: parsed.data.student_identifier ?? "",
        roll_number: parsed.data.student_identifier ?? "",
      },
    },
  });

  if (error) {
    return { error: error.message, message: null };
  }

  // Ensure profile fields are synced even if email autoconfirm is enabled
  if (data.user) {
    await supabase
      .from("profiles")
      .upsert({
        id: data.user.id,
        full_name: parsed.data.full_name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        college_name: parsed.data.college_name,
        department: ["cs", "it", "ds", "other"].includes(parsed.data.department.toLowerCase())
          ? parsed.data.department.toLowerCase()
          : "other",
        department_code: parsed.data.department.toUpperCase(),
        course: parsed.data.course,
        year_semester: parsed.data.year_semester,
        student_identifier: parsed.data.student_identifier ?? null,
        roll_number: parsed.data.student_identifier || null,
        role: "student",
        role_key: "student",
      })
      .select()
      .maybeSingle();
  }

  revalidatePath("/", "layout");

  if (data.session) {
    redirect("/dashboard");
  }

  return {
    error: null,
    message:
      "Account created! Check your email inbox for the verification link to activate your Technologia 2.0 Student Pass.",
  };
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function requestPasswordResetAction(
  _prevState: { error: string | null; message: string | null },
  formData: FormData
): Promise<{ error: string | null; message: string | null }> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Please enter your registered email.", message: null };

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  });

  if (error) return { error: error.message, message: null };

  return {
    error: null,
    message: "If an account exists for that email, a password reset link has been sent.",
  };
}

export async function updatePasswordAction(
  _prevState: { error: string | null; message: string | null },
  formData: FormData
): Promise<{ error: string | null; message: string | null }> {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters long.", message: null };
  }
  if (password !== confirmPassword) {
    return { error: "Passwords do not match.", message: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message, message: null };

  return { error: null, message: "Password updated successfully. You may now sign in." };
}
