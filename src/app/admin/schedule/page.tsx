import { requireStaffPermission } from "@/lib/rbac";
import { AdminScheduleClient } from "@/components/admin/AdminScheduleClient";
import type { ScheduleRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSchedulePage() {
  const { supabase } = await requireStaffPermission("schedule.manage");
  const [{ data: schedules }, { data: events }] = await Promise.all([
    supabase.from("schedules").select("*").order("schedule_date", { ascending: true }).order("start_time", { ascending: true }),
    supabase.from("events").select("id, title").order("title", { ascending: true }),
  ]);

  return <AdminScheduleClient schedules={(schedules ?? []) as ScheduleRecord[]} events={events ?? []} />;
}
