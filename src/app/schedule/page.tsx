import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, MapPin, UserCheck } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { createClient } from "@/utils/supabase/server";
import { getPublicFestContext } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Schedule",
  description: "Day-by-day schedule for Technologia 2.0 (14–16 December 2026).",
};

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const supabase = await createClient();
  const [{ data: schedules }, { events }] = await Promise.all([
    supabase
      .from("schedules")
      .select("*, events(slug, title, category)")
      .order("schedule_date", { ascending: true })
      .order("start_time", { ascending: true }),
    getPublicFestContext(),
  ]);

  const rows =
    schedules && schedules.length > 0
      ? schedules.map((s) => ({
          id: s.id,
          title: s.title,
          day: s.day_number,
          date: s.schedule_date,
          start_time: s.start_time,
          end_time: s.end_time,
          venue: s.venue,
          coordinator: s.coordinator_name,
          status: s.status,
          slug: (s.events as { slug?: string } | null)?.slug ?? null,
        }))
      : events.map((e, idx) => ({
          id: e.id,
          title: e.title,
          day: idx < 2 ? 1 : idx < 5 ? 2 : 3,
          date: e.date || "2026-12-14",
          start_time: e.time || "10:00",
          end_time: e.end_time,
          venue: e.venue || "Main Campus",
          coordinator: e.faculty_coordinator,
          status: e.status,
          slug: e.slug,
        }));

  const days = [1, 2, 3];

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-12">
        <header className="space-y-3 border-b border-[#23272B] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            THREE-DAY TIMELINE • 14–16 DEC 2026
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Fest Schedule
          </h1>
          <p className="max-w-2xl text-base text-[#9BA3AB]">
            Live timetable managed centrally by Technologia 2.0 organisers. Any schedule update syncs here automatically.
          </p>
        </header>

        <div className="space-y-10">
          {days.map((day) => {
            const dayItems = rows.filter((r) => r.day === day);
            const dayDates: Record<number, string> = {
              1: "14 December 2026",
              2: "15 December 2026",
              3: "16 December 2026",
            };
            return (
              <section key={day} className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge variant="emerald" className="px-3 py-1 text-xs">
                    Day {day}
                  </Badge>
                  <h2 className="text-xl font-bold text-[#F5F7F5]">{dayDates[day]}</h2>
                </div>

                {dayItems.length === 0 ? (
                  <p className="rounded-xl border border-[#23272B] bg-[#0E1012] p-5 text-sm text-[#9BA3AB]">
                    Schedule slots for Day {day} will appear here once published.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {dayItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-[#23272B] bg-[#131619] p-5 hover:border-[#00A859]/60 transition-colors"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#34D399]">
                              <Clock className="h-3.5 w-3.5 text-[#00A859]" />
                              {item.start_time}
                              {item.end_time ? ` – ${item.end_time}` : ""}
                            </span>
                            <Badge variant="outline" className="capitalize">
                              {String(item.status || "scheduled").replace(/_/g, " ")}
                            </Badge>
                          </div>
                          <h3 className="text-lg font-bold text-[#F5F7F5]">{item.title}</h3>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-[#9BA3AB]">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-[#00A859]" />
                              {item.date}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-[#00A859]" />
                              {item.venue}
                            </span>
                            {item.coordinator && (
                              <span className="inline-flex items-center gap-1.5">
                                <UserCheck className="h-3.5 w-3.5 text-[#00A859]" />
                                {item.coordinator}
                              </span>
                            )}
                          </div>
                        </div>

                        {item.slug && (
                          <Link
                            href={`/events/${item.slug}`}
                            className="shrink-0 rounded-xl border border-[#23272B] bg-[#0E1012] px-4 py-2 text-xs font-semibold text-[#F5F7F5] hover:border-[#00A859] hover:text-[#34D399] transition-colors"
                          >
                            View Event →
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </PublicShell>
  );
}
