"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Calendar, MapPin, Users, ArrowRight } from "lucide-react";
import type { EventRecord } from "@/types/database";
import { EVENT_STATUS_LABELS } from "@/lib/constants";
import { Input, Select } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";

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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-2xl border border-[#303030] bg-[#151515] p-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#71717A]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events by title, category, or keywords..."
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
          description="Try clearing your search or status filter to explore all Technologia 2.0 competitions."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ev) => {
            const statusCfg =
              EVENT_STATUS_LABELS[ev.status] ?? EVENT_STATUS_LABELS.registration_open;
            return (
              <Link
                key={ev.id}
                href={`/events/${ev.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#303030] bg-[#1D1D1D] p-6 transition-all hover:-translate-y-1 hover:border-[#C62828]/70"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#C62828]">
                      {ev.category || ev.event_type}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusCfg.badgeClass}`}
                    >
                      {statusCfg.label}
                    </span>
                  </div>
                  <h2 className="font-[family-name:var(--font-space-grotesk)] text-xl font-extrabold text-white group-hover:text-red-300 transition-colors">
                    {ev.title}
                  </h2>
                  {ev.tagline && (
                    <p className="mt-1 text-xs font-medium text-zinc-400">{ev.tagline}</p>
                  )}
                  <p className="mt-3 text-sm text-[#A1A1AA] line-clamp-3 leading-relaxed">
                    {ev.description}
                  </p>
                </div>

                <div className="mt-6 space-y-2 border-t border-[#303030] pt-4 text-xs text-[#A1A1AA]">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#C62828]" />
                      {ev.date || "14–16 Dec 2026"} {ev.time ? `• ${ev.time}` : ""}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-[#C62828]" />
                      {ev.registration_type === "individual"
                        ? "Individual"
                        : ev.registration_type === "team"
                        ? `Team (${ev.min_team_size}-${ev.max_team_size})`
                        : "Solo / Team"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                      {ev.venue || "Main Campus"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-white group-hover:text-[#C62828]">
                      View & Register <ArrowRight className="h-3.5 w-3.5" />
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
