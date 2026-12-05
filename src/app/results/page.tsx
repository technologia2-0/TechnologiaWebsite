import type { Metadata } from "next";
import { Trophy, Medal } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { createClient } from "@/utils/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "Event Results",
  description: "Verified winners and PR points awarded across Technologia 2.0 events.",
};

export const dynamic = "force-dynamic";

export default async function ResultsPage() {
  const supabase = await createClient();
  const { data: results } = await supabase
    .from("results")
    .select("*, events(title, slug, category), profiles(full_name, department_code, department)")
    .eq("is_locked", true)
    .order("created_at", { ascending: false });

  const grouped = new Map<
    string,
    { eventTitle: string; category: string; items: NonNullable<typeof results> }
  >();

  for (const row of results ?? []) {
    const ev = row.events as { title?: string; category?: string } | null;
    const key = row.event_id;
    const bucket = grouped.get(key) ?? {
      eventTitle: ev?.title ?? "Event",
      category: ev?.category ?? "Competition",
      items: [],
    };
    bucket.items.push(row);
    grouped.set(key, bucket);
  }

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-10">
        <header className="space-y-3 border-b border-[#23272B] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            VERIFIED STANDINGS
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Competition Results
          </h1>
          <p className="text-base text-[#9BA3AB]">
            Official locked results across all Technologia 2.0 events. First: 100 PR • Second: 50 PR • Third: 20 PR.
          </p>
        </header>

        {grouped.size === 0 ? (
          <EmptyState
            icon={<Trophy className="h-6 w-6" />}
            title="Results Pending Verification"
            description="Verified event winners will appear here as soon as event heads and admins publish results."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from(grouped.entries()).map(([eventId, group]) => (
              <div key={eventId} className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#23272B] pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#00A859]">
                      {group.category}
                    </p>
                    <h2 className="text-xl font-bold text-[#F5F7F5]">{group.eventTitle}</h2>
                  </div>
                  <Trophy className="h-5 w-5 text-[#00A859]" />
                </div>

                <div className="space-y-2.5">
                  {group.items.map((item) => {
                    const prof = item.profiles as {
                      full_name?: string;
                      department_code?: string;
                      department?: string;
                    } | null;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-[#23272B] bg-[#0E1012] px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <Medal className="h-4 w-4 text-[#00A859]" />
                          <div>
                            <p className="text-sm font-bold text-[#F5F7F5]">
                              {prof?.full_name ?? "Participant"}
                            </p>
                            <p className="text-xs text-[#9BA3AB]">
                              {(prof?.department_code || prof?.department || "DEPT").toUpperCase()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={item.position === "first" ? "emerald" : "silver"} className="uppercase">
                            {item.position}
                          </Badge>
                          <p className="mt-1 font-mono text-xs text-[#B8C0C8]">
                            +{item.points_awarded} PR
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
