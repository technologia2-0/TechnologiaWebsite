import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicFestContext } from "@/lib/public-data";
import { EventsCatalogClient } from "@/components/public/EventsCatalogClient";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Explore all eight Technologia 2.0 competitions: Quantum Keys, Infinity Imagination, Incursion Relay, The Spidey Sense, Reality Glitch, The Vision Project, Lost Dimensions, and Secret Wars.",
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const { events } = await getPublicFestContext();

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16 space-y-10">
        <header className="space-y-3 border-b border-[#26372C] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
            COMPETITION ARENAS
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Technologia 2.0 Events
          </h1>
          <p className="max-w-2xl text-base text-[#A3ADA5]">
            Browse official rules, team sizes, schedules, venues, and live registration availability across all eight competitions.
          </p>
        </header>

        <EventsCatalogClient events={events} />
      </div>
    </PublicShell>
  );
}
