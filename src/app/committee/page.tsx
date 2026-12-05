import type { Metadata } from "next";
import Image from "next/image";
import { Users, Mail, Globe, Code2 } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { createClient } from "@/utils/supabase/server";
import { COMMITTEE_GROUPS } from "@/lib/constants";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "Organising Committee",
  description: "Meet the leadership, event heads, and operational teams behind Technologia 2.0.",
};

export const dynamic = "force-dynamic";

export default async function CommitteePage() {
  const supabase = await createClient();
  const { data: members } = await supabase
    .from("committee_members")
    .select("*")
    .neq("visibility", "hidden")
    .order("priority", { ascending: true });

  const activeMembers = (members ?? []).filter((m) => m.is_active !== false);

  const grouped = new Map<string, typeof activeMembers>();
  for (const m of activeMembers) {
    const group = m.team_group || m.designation || "Core Committee";
    const list = grouped.get(group) ?? [];
    list.push(m);
    grouped.set(group, list);
  }

  const orderedGroups = [
    ...COMMITTEE_GROUPS.filter((g) => grouped.has(g)),
    ...Array.from(grouped.keys()).filter((g) => !COMMITTEE_GROUPS.includes(g as never)),
  ];

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 space-y-12">
        <header className="space-y-3 border-b border-[#26372C] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
            FEST COMMAND STRUCTURE
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Organising Committee
          </h1>
          <p className="max-w-2xl text-base text-[#A3ADA5]">
            The student leadership and departmental coordinators orchestrating Technologia 2.0 across CS, IT, and DS.
          </p>
        </header>

        {activeMembers.length === 0 ? (
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="Committee Roster Updating"
            description="Organising committee members added in the Admin Portal automatically appear here."
          />
        ) : (
          <div className="space-y-12">
            {orderedGroups.map((group) => {
              const list = grouped.get(group) ?? [];
              return (
                <section key={group} className="space-y-5">
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-[#F5F7F5]">{group}</h2>
                    <Badge variant="emerald">{list.length}</Badge>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {list.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-[#26372C] bg-[#101B14] p-5 flex flex-col justify-between gap-4 hover:border-[#00C853]/60 transition-colors"
                      >
                        <div className="flex items-center gap-3.5">
                          {m.image_url ? (
                            <Image
                              src={m.image_url}
                              alt={m.name}
                              width={56}
                              height={56}
                              className="h-14 w-14 rounded-full object-cover border border-[#00C853]/50"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#00C853]/50 bg-[#0A120D] font-bold text-lg text-[#39FF88]">
                              {m.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="truncate text-base font-bold text-[#F5F7F5]">{m.name}</h3>
                            <p className="truncate text-xs font-semibold text-[#00C853]">
                              {m.designation}
                            </p>
                            <p className="truncate text-xs text-[#A3ADA5]">
                              {m.department} {m.year ? `• ${m.year}` : ""}
                            </p>
                          </div>
                        </div>

                        {m.description && (
                          <p className="text-xs text-[#A3ADA5] line-clamp-2">{m.description}</p>
                        )}

                        <div className="flex items-center gap-3 pt-2 border-t border-[#26372C] text-[#A3ADA5]">
                          {m.email && (
                            <a href={`mailto:${m.email}`} aria-label={`Email ${m.name}`} className="hover:text-[#39FF88]">
                              <Mail className="h-4 w-4" />
                            </a>
                          )}
                          {m.linkedin_url && (
                            <a href={m.linkedin_url} target="_blank" rel="noreferrer" aria-label={`LinkedIn ${m.name}`} className="hover:text-[#39FF88]">
                              <Globe className="h-4 w-4" />
                            </a>
                          )}
                          {m.github_url && (
                            <a href={m.github_url} target="_blank" rel="noreferrer" aria-label={`GitHub ${m.name}`} className="hover:text-[#39FF88]">
                              <Code2 className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
