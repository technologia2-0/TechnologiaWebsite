"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";

export async function updateHelpdeskTicketAction(payload: {
  ticketId: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  assigned_to?: string | null;
  resolution_response?: string;
  internal_note?: string;
}) {
  const { supabase, profile, user } = await requireStaffPermission("helpdesk.manage");

  const { data: ticket } = await supabase
    .from("helpdesk_tickets")
    .select("*")
    .eq("id", payload.ticketId)
    .single();
  if (!ticket) return { error: "Ticket not found." };

  const notes = Array.isArray(ticket.internal_notes) ? [...ticket.internal_notes] : [];
  if (payload.internal_note?.trim()) {
    notes.push({
      author: profile?.full_name || "Organiser",
      note: payload.internal_note.trim(),
      created_at: new Date().toISOString(),
    });
  }

  const isResolved = payload.status === "resolved" || payload.status === "closed";

  const { error } = await supabase
    .from("helpdesk_tickets")
    .update({
      status: payload.status,
      assigned_to: payload.assigned_to || null,
      resolution_response: payload.resolution_response?.trim() || ticket.resolution_response,
      internal_notes: notes,
      resolved_at: isResolved && !ticket.resolved_at ? new Date().toISOString() : ticket.resolved_at,
      updated_at: new Date().toISOString(),
    })
    .eq("id", payload.ticketId);

  if (error) return { error: error.message };

  if (payload.resolution_response?.trim() && ticket.user_id) {
    const { data: notif } = await supabase
      .from("notifications")
      .insert({
        user_id: ticket.user_id,
        sender_id: user.id,
        title: `Helpdesk Reply [${ticket.ticket_code}]`,
        message: payload.resolution_response.trim(),
        type: "info",
        audience_type: "individual",
        channel: "in_app",
        status: "sent",
        sent_at: new Date().toISOString(),
        total_recipients: 1,
        delivered_count: 1,
        action_url: "/dashboard/profile",
      })
      .select()
      .maybeSingle();

    if (notif) {
      await supabase.from("notification_recipients").insert({
        notification_id: notif.id,
        user_id: ticket.user_id,
        channel: "in_app",
        delivery_status: "delivered",
      });
    }
  }

  await logAuditAction({
    action: "UPDATE_HELPDESK_TICKET",
    entity: "helpdesk_tickets",
    entityId: payload.ticketId,
    details: { status: payload.status },
  });

  revalidatePath("/admin/helpdesk");
  revalidatePath("/dashboard/profile");
  return { error: null };
}
