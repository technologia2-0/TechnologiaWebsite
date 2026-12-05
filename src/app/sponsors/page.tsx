import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { createClient } from "@/utils/supabase/server";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Sponsors & Partners",
  description: "Official sponsors and industry partners supporting Technologia 2.0.",
};

export const dynamic = "force-dynamic";

export default async function SponsorsPage() {
  const supabase = await createClient();
  const { data: sponsors } = await supabase
    .from("sponsors")
    .select("*")
    .order("priority", { ascending: true });

  const visible = (sponsors ?? []).filter((s) => s.is_public !== false && s.status !== "inactive");

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-12">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#26372C] pb-8">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
              INDUSTRY ALLIANCES
            </p>
            <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
              Sponsors & Partners
            </h1>
            <p className="max-w-2xl text-base text-[#A3ADA5]">
              Organisations powering innovation, prizes, and technical excellence at Technologia 2.0.
            </p>
          </div>
          <Link href="/contact">
            <Button variant="outline">Become a Sponsor</Button>
          </Link>
        </header>

        {visible.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="Sponsorship Lineup Coming Soon"
            description="Sponsors published by the Technologia 2.0 PR & Admin teams will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visible.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 flex flex-col justify-between gap-4 hover:border-[#00C853]/60 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge variant={s.category === "title" ? "emerald" : "silver"} className="uppercase">
                      {s.category} Sponsor
                    </Badge>
                    {s.website_url && (
                      <a
                        href={s.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-[#A3ADA5] hover:text-[#39FF88] inline-flex items-center gap-1"
                      >
                        Visit <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  <div className="flex h-24 items-center justify-center rounded-xl border border-[#26372C] bg-[#0A120D] p-4">
                    {s.logo_url ? (
                      <Image
                        src={s.logo_url}
                        alt={s.name}
                        width={160}
                        height={72}
                        className="max-h-16 w-auto object-contain"
                      />
                    ) : (
                      <span className="text-lg font-bold text-[#F5F7F5]">{s.name}</span>
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#F5F7F5]">{s.name}</h2>
                    {s.description && (
                      <p className="mt-1.5 text-sm text-[#A3ADA5]">{s.description}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
