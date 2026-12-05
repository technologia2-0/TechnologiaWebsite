"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission } from "@/lib/rbac";

export async function createTaskAction(payload: {
  title: string;
  description?: string;
  assigned_to?: string | null;
  assigned_to_name?: string;
  event_id?: string | null;
  priority: "low" | "medium" | "high" | "critical";
  due_date?: string;
}) {
  const { supabase, user } = await requireStaffPermission("tasks.manage");
  const { error } = await supabase.from("tasks").insert({
    title: payload.title,
    description: payload.description || null,
    assigned_to: payload.assigned_to || null,
    assigned_to_name: payload.assigned_to_name || null,
    created_by: user.id,
    event_id: payload.event_id || null,
    priority: payload.priority,
    status: "todo",
    due_date: payload.due_date || null,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/tasks");
  return { error: null };
}

export async function updateTaskStatusAction(
  taskId: string,
  status: "todo" | "in_progress" | "review" | "completed"
) {
  const { supabase } = await requireStaffPermission("tasks.manage");
  await supabase
    .from("tasks")
    .update({
      status,
      completed_at: status === "completed" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId);
  revalidatePath("/admin/tasks");
}

export async function addTaskCommentAction(taskId: string, text: string) {
  const { supabase, profile } = await requireStaffPermission("tasks.manage");
  if (!text.trim()) return;
  const { data: task } = await supabase.from("tasks").select("comments").eq("id", taskId).single();
  const existing = Array.isArray(task?.comments) ? task.comments : [];
  const next = [
    ...existing,
    {
      author: profile?.full_name || "Organiser",
      text: text.trim(),
      created_at: new Date().toISOString(),
    },
  ];
  await supabase.from("tasks").update({ comments: next }).eq("id", taskId);
  revalidatePath("/admin/tasks");
}
