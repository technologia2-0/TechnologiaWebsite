import { requireStaffPermission, isStaffProfile } from "@/lib/rbac";
import { AdminEventsClient } from "@/components/admin/AdminEventsClient";
import type { EventRecord, EventRegistrationField } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const { supabase, roleKey, permissions } = await requireStaffPermission("events.view");

  const [{ data: events }, { data: fields }, { data: regs }, { data: staff }] = await Promise.all([
    supabase.from("events").select("*").order("date", { ascending: true }),
    supabase.from("event_registration_fields").select("*").order("sort_order", { ascending: true }),
    supabase.from("registrations").select("event_id").neq("status", "cancelled"),
    supabase.from("profiles").select("id, full_name, role, role_key").order("full_name", { ascending: true }),
  ]);

  const fieldsByEvent: Record<string, EventRegistrationField[]> = {};
  for (const f of (fields ?? []) as EventRegistrationField[]) {
    if (!fieldsByEvent[f.event_id]) fieldsByEvent[f.event_id] = [];
    fieldsByEvent[f.event_id].push(f);
  }

  const regCountsByEvent: Record<string, number> = {};
  for (const r of regs ?? []) {
    regCountsByEvent[r.event_id] = (regCountsByEvent[r.event_id] ?? 0) + 1;
  }

  const coordinators = (staff ?? [])
    .filter((s) => isStaffProfile(s as never))
    .map((s) => ({ id: s.id, full_name: s.full_name }));

  const canManage = roleKey === "super_admin" || permissions.includes("events.manage");

  return (
    <AdminEventsClient
      events={(events ?? []) as EventRecord[]}
      fieldsByEvent={fieldsByEvent}
      regCountsByEvent={regCountsByEvent}
      coordinators={coordinators}
      canManage={canManage}
    />
  );
}
