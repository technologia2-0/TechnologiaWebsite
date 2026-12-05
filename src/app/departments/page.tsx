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
        <header className="space-y-3 border-b border-[#26372C] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
            INTERDEPARTMENTAL ALLIANCE
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Participating & Organising Departments
          </h1>
          <p className="max-w-3xl text-base text-[#A3ADA5]">
            Technologia 2.0 is jointly organised by Computer Science (CS), Information Technology (IT),
            and Data Science (DS).
          </p>
        </header>

        <div className="rounded-2xl border border-[#00C853]/45 bg-[#0A120D] p-6 flex items-start gap-4 emerald-glow-border">
          <ShieldAlert className="h-6 w-6 text-[#00C853] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#F5F7F5]">
              Best Department Trophy Eligibility Rule
            </h2>
            <p className="text-sm text-[#A3ADA5] leading-relaxed">
              As the three organising departments, <strong className="text-[#F5F7F5]">CS, IT, and DS</strong>{" "}
              are excluded from competing for the Best Department Trophy. However, individual students from CS, IT,
              and DS are fully eligible to participate and win individual/team prizes and certificates in any event.
              The final departmental leaderboard remains hidden on Days 1 and 2 and is published on Day 3.
            </p>
          </div>
        </div>

        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[#F5F7F5] flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#00C853]" /> Organising Departments
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {organising.map((d) => (
              <div key={d.code} className="rounded-2xl border border-[#00C853]/35 bg-[#101B14] p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="emerald">Organising Host</Badge>
                  <span className="font-mono text-xs font-bold text-[#AEB8B1]">{d.code}</span>
                </div>
                <h3 className="text-xl font-bold text-[#F5F7F5]">{d.name}</h3>
                <p className="text-sm text-[#A3ADA5]">{d.description}</p>
                <p className="text-xs text-[#AEB8B1] pt-2 border-t border-[#26372C]">
                  Individual awards: Eligible • Best Dept Trophy: Excluded
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[#F5F7F5] flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#00C853]" /> Trophy-Eligible Departments
          </h2>
          {competing.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {competing.map((d) => (
                <div key={d.code} className="rounded-2xl border border-[#26372C] bg-[#101B14] p-5 space-y-2">
                  <Badge variant="success">Trophy Eligible</Badge>
                  <h3 className="text-lg font-bold text-[#F5F7F5] pt-1">{d.name}</h3>
                  <p className="text-xs text-[#A3ADA5]">{d.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#A3ADA5]">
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
