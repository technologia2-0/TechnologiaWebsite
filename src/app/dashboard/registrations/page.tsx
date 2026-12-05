import * as React from "react";
import { redirect } from "next/navigation";
import { getAuthProfile } from "@/lib/rbac";
import { getPublicFestContext } from "@/lib/public-data";
import { RegistrationsClient } from "@/components/student/RegistrationsClient";
import type { EventRegistrationField, RegistrationRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function StudentRegistrationsPage() {
  const { supabase, user } = await getAuthProfile();
  if (!user) redirect("/login");

  const [{ events }, { data: customFields }, { data: regs }] = await Promise.all([
    getPublicFestContext(),
    supabase.from("event_registration_fields").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("registrations")
      .select("*, event:events(*), team:teams(*, team_members(*))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const fieldsByEvent: Record<string, EventRegistrationField[]> = {};
  for (const f of (customFields ?? []) as EventRegistrationField[]) {
    if (!fieldsByEvent[f.event_id]) fieldsByEvent[f.event_id] = [];
    fieldsByEvent[f.event_id].push(f);
  }

  return (
    <React.Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-[#0E1012]" />}>
      <RegistrationsClient
        events={events}
        fieldsByEvent={fieldsByEvent}
        registrations={(regs ?? []) as unknown as RegistrationRecord[]}
      />
    </React.Suspense>
  );
}
