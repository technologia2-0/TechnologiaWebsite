"use server";

import { createClient } from "@/utils/supabase/server";
import { helpdeskSchema } from "@/lib/validators";
import { revalidatePath } from "next/cache";

export async function submitHelpdeskTicketAction(
  _prevState: { error: string | null; ticketCode: string | null },
  formData: FormData
): Promise<{ error: string | null; ticketCode: string | null }> {
  const parsed = helpdeskSchema.safeParse({
    requester_name: formData.get("requester_name"),
    requester_email: formData.get("requester_email"),
    department: formData.get("department") || undefined,
    event_id: formData.get("event_id") || null,
    subject: formData.get("subject"),
    category: formData.get("category") || "general",
    description: formData.get("description"),
    priority: formData.get("priority") || "normal",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please complete all required fields.",
      ticketCode: null,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ticketCode = `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const { error } = await supabase.from("helpdesk_tickets").insert({
    ticket_code: ticketCode,
    user_id: user?.id ?? null,
    requester_name: parsed.data.requester_name,
    requester_email: parsed.data.requester_email,
    department: parsed.data.department ?? null,
    event_id: parsed.data.event_id ?? null,
    subject: parsed.data.subject,
    category: parsed.data.category,
    description: parsed.data.description,
    priority: parsed.data.priority,
    status: "open",
  });

  if (error) {
    return { error: "Failed to submit ticket. Please try again.", ticketCode: null };
  }

  revalidatePath("/admin/helpdesk");
  return { error: null, ticketCode };
}
