"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";
import { eventSchema } from "@/lib/validators";

export async function upsertEventAction(payload: {
  id?: string | null;
  title: string;
  slug: string;
  category: string;
  tagline?: string;
  description: string;
  status: string;
  registration_type: string;
  min_team_size: number;
  max_team_size: number;
  registration_limit?: number | null;
  date?: string;
  time?: string;
  end_time?: string;
  venue?: string;
  rules?: string;
  eligibility?: string;
  registration_deadline?: string;
  banner_url?: string;
  coordinator_id?: string | null;
  is_featured: boolean;
}) {
  const { supabase } = await requireStaffPermission("events.manage");

  const parsed = eventSchema.safeParse({
    ...payload,
    registration_limit: payload.registration_limit ?? null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid event fields." };
  }

  const data = parsed.data;
  const isRegistrationOpen = data.status === "registration_open";
  const isTeamEvent = data.registration_type !== "individual";

  if (payload.id) {
    const { error } = await supabase
      .from("events")
      .update({
        title: data.title,
        slug: data.slug,
        category: data.category,
        event_type: data.category,
        tagline: data.tagline || null,
        description: data.description,
        status: data.status,
        is_registration_open: isRegistrationOpen,
        registration_type: data.registration_type,
        is_team_event: isTeamEvent,
        min_team_size: data.min_team_size,
        max_team_size: data.max_team_size,
        registration_limit: data.registration_limit && data.registration_limit > 0 ? data.registration_limit : null,
        date: data.date || null,
        time: data.time || null,
        end_time: data.end_time || null,
        venue: data.venue || null,
        rules: data.rules || null,
        eligibility: data.eligibility || null,
        registration_deadline: data.registration_deadline || null,
        banner_url: payload.banner_url || null,
        coordinator_id: payload.coordinator_id || null,
        is_featured: data.is_featured,
      })
      .eq("id", payload.id);

    if (error) return { error: error.message };
    await logAuditAction({ action: "UPDATE_EVENT", entity: "events", entityId: payload.id, details: { title: data.title, status: data.status } });
  } else {
    const { data: edition } = await supabase
      .from("editions")
      .select("id")
      .eq("status", "active")
      .limit(1)
      .maybeSingle();

    const { data: inserted, error } = await supabase
      .from("events")
      .insert({
        edition_id: edition?.id,
        title: data.title,
        slug: data.slug,
        category: data.category,
        event_type: data.category,
        tagline: data.tagline || null,
        description: data.description,
        status: data.status,
        is_registration_open: isRegistrationOpen,
        registration_type: data.registration_type,
        is_team_event: isTeamEvent,
        min_team_size: data.min_team_size,
        max_team_size: data.max_team_size,
        registration_limit: data.registration_limit && data.registration_limit > 0 ? data.registration_limit : null,
        date: data.date || null,
        time: data.time || null,
        end_time: data.end_time || null,
        venue: data.venue || null,
        rules: data.rules || null,
        eligibility: data.eligibility || null,
        registration_deadline: data.registration_deadline || null,
        banner_url: payload.banner_url || null,
        coordinator_id: payload.coordinator_id || null,
        is_featured: data.is_featured,
        publication_status: "published",
      })
      .select()
      .single();

    if (error) return { error: error.message };
    await logAuditAction({ action: "CREATE_EVENT", entity: "events", entityId: inserted?.id, details: { title: data.title } });
  }

  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  return { error: null };
}

export async function archiveEventAction(eventId: string) {
  const { supabase } = await requireStaffPermission("events.manage");
  const { error } = await supabase
    .from("events")
    .update({ publication_status: "archived", status: "cancelled", is_registration_open: false })
    .eq("id", eventId);

  if (error) return { error: error.message };

  await logAuditAction({ action: "ARCHIVE_EVENT", entity: "events", entityId: eventId });
  revalidatePath("/admin/events");
  revalidatePath("/events");
  return { error: null };
}

export async function saveCustomFormFieldAction(payload: {
  event_id: string;
  field_key: string;
  label: string;
  field_type: string;
  placeholder?: string;
  options?: string[];
  is_required: boolean;
}) {
  const { supabase } = await requireStaffPermission("events.manage");
  const cleanKey = payload.field_key
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_|_$/g, "");

  const { error } = await supabase.from("event_registration_fields").upsert(
    {
      event_id: payload.event_id,
      field_key: cleanKey || `field_${Date.now()}`,
      label: payload.label,
      field_type: payload.field_type,
      placeholder: payload.placeholder || null,
      options: payload.options ?? [],
      is_required: payload.is_required,
    },
    { onConflict: "event_id,field_key" }
  );

  if (error) return { error: error.message };
  await logAuditAction({
    action: "UPDATE_EVENT_FORM_FIELDS",
    entity: "event_registration_fields",
    entityId: payload.event_id,
    details: { field_key: cleanKey },
  });
  revalidatePath("/admin/events");
  revalidatePath("/dashboard/registrations");
  return { error: null };
}

export async function deleteCustomFormFieldAction(fieldId: string) {
  const { supabase } = await requireStaffPermission("events.manage");
  const { error } = await supabase.from("event_registration_fields").delete().eq("id", fieldId);
  if (error) return { error: error.message };
  revalidatePath("/admin/events");
  revalidatePath("/dashboard/registrations");
  return { error: null };
}
