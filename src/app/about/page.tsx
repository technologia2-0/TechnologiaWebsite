import type { Metadata } from "next";
import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicFestContext } from "@/lib/public-data";
import { createClient } from "@/utils/supabase/server";
import { Shield, Calendar, Cpu, Award } from "lucide-react";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About Technologia 2.0",
  description:
    "Discover the mission, vision, organising departments (CS, IT, DS), and heritage of Technologia 2.0 — Avengers: Doomsday Edition.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { homepage } = await getPublicFestContext();
  const supabase = await createClient();
  const { data: history } = await supabase
    .from("technologia_history")
    .select("*")
    .order("year", { ascending: false });

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-16">
        <header className="space-y-4 border-b border-[#26372C] pb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
            FEST DOSSIER
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            {homepage.about_title}
          </h1>
          <p className="max-w-3xl text-base sm:text-lg text-[#A3ADA5] leading-relaxed">
            {homepage.about_description}
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#26372C] bg-[#101B14] p-7 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#008F52]/20 border border-[#00C853]/50 text-[#00C853]">
              <Cpu className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#F5F7F5]">Vision</h2>
            <p className="text-sm text-[#A3ADA5] leading-relaxed">{homepage.vision_text}</p>
          </div>

          <div className="rounded-2xl border border-[#26372C] bg-[#101B14] p-7 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#008F52]/20 border border-[#00C853]/50 text-[#00C853]">
              <Shield className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#F5F7F5]">Mission</h2>
            <p className="text-sm text-[#A3ADA5] leading-relaxed">{homepage.mission_text}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-[#00C853]/40 bg-[#0A120D] p-8 space-y-6 emerald-glow-border">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#F5F7F5]">
                Edition 2.0: Avengers: Doomsday
              </h2>
              <p className="mt-1 text-sm text-[#A3ADA5]">
                Organised jointly by Computer Science (CS), Information Technology (IT), and Data Science (DS).
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#26372C] bg-[#101B14] px-4 py-2 text-sm font-semibold text-[#F5F7F5]">
              <Calendar className="h-4 w-4 text-[#00C853]" />
              {homepage.fest_dates_label}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-[#A3ADA5]">
            <div className="rounded-xl border border-[#26372C] bg-[#101B14] p-4">
              <p className="font-bold text-[#F5F7F5]">Unified Student Ecosystem</p>
              <p className="mt-1 text-xs">
                Single student account for multi-event participation, live schedule tracking, QR passes, and instant certificates.
              </p>
            </div>
            <div className="rounded-xl border border-[#26372C] bg-[#101B14] p-4">
              <p className="font-bold text-[#F5F7F5]">Transparent PR Scoring</p>
              <p className="mt-1 text-xs">
                100 / 50 / 20 PR point system with CS, IT & DS excluded from Best Department Trophy competition.
              </p>
            </div>
            <div className="rounded-xl border border-[#26372C] bg-[#101B14] p-4">
              <p className="font-bold text-[#F5F7F5]">Audited Operations</p>
              <p className="mt-1 text-xs">
                Role-based admin controls, live QR attendance check-ins, and real-time analytics exports.
              </p>
            </div>
          </div>
        </section>

        {history && history.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-[#F5F7F5] flex items-center gap-2">
              <Award className="h-5 w-5 text-[#00C853]" /> Past Editions Archive
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {history.map((item) => (
                <div key={item.id} className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-extrabold text-[#F5F7F5]">Technologia {item.year}</span>
                    {item.theme && (
                      <span className="text-xs font-semibold text-[#00C853]">{item.theme}</span>
                    )}
                  </div>
                  <p className="text-sm text-[#A3ADA5]">{item.short_description}</p>
                  <div className="pt-2 flex gap-4 text-xs text-[#AEB8B1]">
                    <span>Participants: {item.participants_count}</span>
                    <span>Events: {item.events_count}</span>
                    {item.winning_department && <span>Trophy: {item.winning_department}</span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap gap-4">
          <Link href="/events"><Button>Explore All 8 Events</Button></Link>
          <Link href="/register"><Button variant="outline">Create Student Account</Button></Link>
        </div>
      </div>
    </PublicShell>
  );
}
