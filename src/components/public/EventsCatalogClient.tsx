"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  Calendar,
  MapPin,
  Users,
  ArrowUpRight,
  Keyboard,
  Sparkles,
  Zap,
  Brain,
  Film,
  Rocket,
  Compass,
  Lock,
} from "lucide-react";
import type { EventRecord } from "@/types/database";
import { EVENT_STATUS_LABELS } from "@/lib/constants";
import { Input, Select } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";

const EVENT_ICON_MAP: Record<string, React.ReactNode> = {
  "quantum-keys": <Keyboard className="h-4 w-4" />,
  "infinity-imagination": <Sparkles className="h-4 w-4" />,
  "incursion-relay": <Zap className="h-4 w-4" />,
  "the-spidey-sense": <Brain className="h-4 w-4" />,
  "reality-glitch": <Film className="h-4 w-4" />,
  "the-vision-project": <Rocket className="h-4 w-4" />,
  "lost-dimensions": <Compass className="h-4 w-4" />,
  "secret-wars": <Lock className="h-4 w-4" />,
};

export function EventsCatalogClient({ events }: { events: EventRecord[] }) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");
  const [status, setStatus] = React.useState("all");

  const categories = React.useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => {
      if (e.category || e.event_type) set.add(e.category || e.event_type);
    });
    return Array.from(set);
  }, [events]);

  const filtered = React.useMemo(() => {
    return events.filter((ev) => {
      const cat = ev.category || ev.event_type || "";
      const matchesQuery =
        !query.trim() ||
        ev.title.toLowerCase().includes(query.toLowerCase()) ||
        (ev.description ?? "").toLowerCase().includes(query.toLowerCase()) ||
        cat.toLowerCase().includes(query.toLowerCase());
      const matchesCat = category === "all" || cat === category;
      const matchesStatus = status === "all" || ev.status === status;
      return matchesQuery && matchesCat && matchesStatus;
    });
  }, [events, query, category, status]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-xl border border-[#23272B] bg-[#0E1012] p-3.5">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#687078]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search competitions by title or category..."
            className="pl-10"
          />
        </div>
        <Select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All Statuses</option>
          {Object.entries(EVENT_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No Matching Events"
          description="Try clearing your search or status filter to view all competitions."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ev, index) => {
            const statusCfg =
              EVENT_STATUS_LABELS[ev.status] ?? EVENT_STATUS_LABELS.registration_open;
            const icon = EVENT_ICON_MAP[ev.slug] ?? <Sparkles className="h-4 w-4" />;

            return (
              <Link
                key={ev.id}
                href={`/events/${ev.slug}`}
                className="group flex flex-col justify-between rounded-xl doomsday-card p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#23272B] bg-[#0E1012] text-[#B8C0C8] group-hover:border-[#00A859]/50 group-hover:text-white transition-colors">
                        {icon}
                      </span>
                      <span className="font-mono text-xs text-[#687078]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusCfg.badgeClass}`}
                    >
                      {statusCfg.label}
                    </span>
                  </div>

                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#9BA3AB]">
                    {ev.category || ev.event_type}
                  </p>
                  <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-[#F5F6F7] group-hover:text-white">
                    {ev.title}
                  </h2>
                  {ev.tagline && (
                    <p className="mt-1 text-xs text-[#B8C0C8]">{ev.tagline}</p>
                  )}
                  <p className="mt-3 text-sm text-[#9BA3AB] line-clamp-3 leading-relaxed">
                    {ev.description}
                  </p>
                </div>

                <div className="mt-6 space-y-2 border-t border-[#23272B] pt-4 text-xs text-[#9BA3AB]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#687078]" />
                      {ev.date || "14–16 Dec 2026"} {ev.time ? `• ${ev.time}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#687078]" />
                      {ev.registration_type === "individual"
                        ? "Individual"
                        : ev.registration_type === "team"
                        ? `Team (${ev.min_team_size}-${ev.max_team_size})`
                        : "Solo / Team"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 text-[#687078]" />
                      {ev.venue || "Main Campus"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#00A859] group-hover:translate-x-0.5 transition-transform">
                      Details <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
