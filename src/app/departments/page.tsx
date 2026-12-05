import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Trophy, ShieldAlert, ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicFestContext } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Departments",
  description:
    "Organising departments (CS, IT, DS) and participating departments competing for the Technologia 2.0 Best Department Trophy.",
};

export const dynamic = "force-dynamic";

export default async function DepartmentsPage() {
  const { departments } = await getPublicFestContext();
  const organising = departments.filter((d) => d.is_organising);
  const competing = departments.filter((d) => !d.is_organising);

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-14">
        <header className="space-y-3 border-b border-[#303030] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C62828]">
            INTERDEPARTMENTAL ALLIANCE
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-white">
            Participating & Organising Departments
          </h1>
          <p className="max-w-3xl text-base text-[#A1A1AA]">
            Technologia 2.0 is jointly organised by Computer Science (CS), Information Technology (IT),
            and Data Science (DS).
          </p>
        </header>

        {/* Rule Callout */}
        <div className="rounded-2xl border border-[#C62828]/50 bg-[#151515] p-6 flex items-start gap-4 crimson-glow-border">
          <ShieldAlert className="h-6 w-6 text-[#C62828] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white">
              Best Department Trophy Eligibility Rule
            </h2>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">
              As the three organising departments, <strong className="text-white">CS, IT, and DS</strong>{" "}
              are excluded from competing for the Best Department Trophy. However, individual students from CS, IT,
              and DS are fully eligible to participate and win individual/team prizes and certificates in any event.
              The final departmental leaderboard remains hidden on Days 1 and 2 and is published on Day 3.
            </p>
          </div>
        </div>

        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#C62828]" /> Organising Departments
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {organising.map((d) => (
              <div key={d.code} className="rounded-2xl border border-[#C62828]/40 bg-[#1D1D1D] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="crimson">Organising Host</Badge>
                  <span className="font-mono text-xs font-bold text-zinc-400">{d.code}</span>
                </div>
                <h3 className="text-xl font-bold text-white">{d.name}</h3>
                <p className="text-sm text-[#A1A1AA]">{d.description}</p>
                <p className="text-xs text-zinc-400 pt-2 border-t border-[#303030]">
                  Individual awards: Eligible • Best Dept Trophy: Excluded
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#C62828]" /> Trophy-Eligible Departments
          </h2>
          {competing.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {competing.map((d) => (
                <div key={d.code} className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5 space-y-2">
                  <Badge variant="success">Trophy Eligible</Badge>
                  <h3 className="text-lg font-bold text-white pt-1">{d.name}</h3>
                  <p className="text-xs text-[#A1A1AA]">{d.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#A1A1AA]">
              All external and non-organising departments earn PR points (1st: 100, 2nd: 50, 3rd: 20) toward the Best Department Trophy.
            </p>
          )}
        </section>

        <div className="flex gap-4">
          <Link href="/leaderboard"><Button>View PR Leaderboard <ArrowRight className="h-4 w-4" /></Button></Link>
          <Link href="/events"><Button variant="outline">Explore Events</Button></Link>
        </div>
      </div>
    </PublicShell>
  );
}
