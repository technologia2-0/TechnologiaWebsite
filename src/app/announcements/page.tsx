import type { Metadata } from "next";
import { Megaphone } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { createClient } from "@/utils/supabase/server";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = {
  title: "Announcements",
  description: "Official Technologia 2.0 announcements, rule updates, and urgent notices.",
};

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  const supabase = await createClient();
  const { data: items } = await supabase
    .from("announcements")
    .select("*")
    .neq("publication_status", "archived")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });

  const list = items ?? [];

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 space-y-10">
        <header className="space-y-3 border-b border-[#23272B] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            COMMAND TRANSMISSIONS
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Official Announcements
          </h1>
          <p className="text-base text-[#9BA3AB]">
            Stay updated with schedule updates, venue notices, and fest briefings.
          </p>
        </header>

        {list.length === 0 ? (
          <EmptyState
            icon={<Megaphone className="h-6 w-6" />}
            title="No Active Announcements"
            description="Official bulletins published by the PR and Admin teams will appear here."
          />
        ) : (
          <div className="space-y-4">
            {list.map((a) => (
              <article
                key={a.id}
                className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={a.priority === "urgent" ? "warning" : "emerald"}>
                      {a.priority || a.type || "Notice"}
                    </Badge>
                    {a.is_pinned && <Badge variant="silver">Pinned</Badge>}
                    {a.target_audience && a.target_audience !== "all" && (
                      <Badge variant="outline">{a.target_audience}</Badge>
                    )}
                  </div>
                  <span className="text-xs text-[#9BA3AB]">
                    {new Date(a.created_at).toLocaleString()}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-[#F5F7F5]">{a.title}</h2>
                <p className="text-sm text-[#9BA3AB] whitespace-pre-line leading-relaxed">
                  {a.description || a.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
