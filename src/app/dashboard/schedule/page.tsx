import { redirect } from "next/navigation";
import Link from "next/link";
import { Calendar, Clock, MapPin, CheckCircle2 } from "lucide-react";
import { getAuthProfile } from "@/lib/rbac";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function StudentSchedulePage() {
  const { supabase, user } = await getAuthProfile();
  if (!user) redirect("/login");

  const [{ data: myRegs }, { data: schedules }] = await Promise.all([
    supabase
      .from("registrations")
      .select("event_id, registration_code, events(id, title, slug, date, time, end_time, venue, status)")
      .eq("user_id", user.id)
      .neq("status", "cancelled"),
    supabase
      .from("schedules")
      .select("*, events(slug, title)")
      .order("schedule_date", { ascending: true })
      .order("start_time", { ascending: true }),
  ]);

  const myEventIds = new Set((myRegs ?? []).map((r) => r.event_id));

  return (
    <div className="space-y-8">
      <div className="border-b border-[#23272B] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          My Event Schedule
        </h1>
        <p className="text-sm text-[#9BA3AB]">
          Live timeslots and venues for your registered competitions and overall Technologia 2.0 agenda.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white">Your Registered Events</h2>
        {(myRegs ?? []).length === 0 ? (
          <EmptyState
            icon={<Calendar className="h-6 w-6" />}
            title="No Events Scheduled Yet"
            description="Once you register for competitions, your personalised schedule appears here."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(myRegs ?? []).map((reg) => {
              const ev = reg.events as {
                title?: string;
                slug?: string;
                date?: string;
                time?: string;
                end_time?: string;
                venue?: string;
                status?: string;
              } | null;
              return (
                <div
                  key={reg.event_id}
                  className="rounded-2xl border border-[#00A859]/40 bg-[#131619] p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="emerald">
                      <CheckCircle2 className="h-3 w-3" /> Registered
                    </Badge>
                    <span className="font-mono text-xs text-zinc-400">{reg.registration_code}</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{ev?.title || "Event"}</h3>
                  <div className="flex flex-wrap gap-4 text-xs text-[#9BA3AB]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#00A859]" />
                      {ev?.date || "14–16 Dec 2026"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#00A859]" />
                      {ev?.time || "TBA"} {ev?.end_time ? `– ${ev.end_time}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#00A859]" />
                      {ev?.venue || "Main Campus"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {schedules && schedules.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-white">Full Central Schedule</h2>
          <div className="space-y-2.5">
            {schedules.map((s) => {
              const isMine = s.event_id ? myEventIds.has(s.event_id) : false;
              return (
                <div
                  key={s.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4 ${
                    isMine
                      ? "border-[#00A859]/50 bg-[#131619]"
                      : "border-[#23272B] bg-[#0E1012]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">Day {s.day_number}</Badge>
                      <span className="font-mono text-xs text-[#00A859]">
                        {s.schedule_date} • {s.start_time}
                        {s.end_time ? `–${s.end_time}` : ""}
                      </span>
                      {isMine && <Badge variant="success">My Event</Badge>}
                    </div>
                    <p className="font-bold text-white">{s.title}</p>
                    <p className="text-xs text-[#9BA3AB]">{s.venue}</p>
                  </div>
                  {(s.events as { slug?: string } | null)?.slug && (
                    <Link
                      href={`/events/${(s.events as { slug?: string }).slug}`}
                      className="text-xs font-semibold text-[#00A859] hover:underline"
                    >
                      Event Info →
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
