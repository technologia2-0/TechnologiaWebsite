import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Trophy,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getPublicFestContext } from "@/lib/public-data";
import { createClient } from "@/utils/supabase/server";
import { EVENT_STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { events } = await getPublicFestContext();
  const ev = events.find((e) => e.slug === slug || e.id === slug);
  if (!ev) return { title: "Event Not Found" };
  return {
    title: ev.title,
    description: ev.description ?? `${ev.title} at Technologia 2.0`,
  };
}

function isDeadlineExpired(deadline?: string | null) {
  return deadline ? new Date(deadline).getTime() < Date.now() : false;
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { events } = await getPublicFestContext();
  const event = events.find((e) => e.slug === slug || e.id === slug);

  if (!event) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let existingRegId: string | null = null;
  let registrationCount = 0;

  if (!event.id.startsWith("seed-")) {
    const [{ data: myReg }, { count }] = await Promise.all([
      user
        ? supabase
            .from("registrations")
            .select("id")
            .eq("user_id", user.id)
            .eq("event_id", event.id)
            .neq("status", "cancelled")
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from("registrations")
        .select("id", { count: "exact", head: true })
        .eq("event_id", event.id)
        .neq("status", "cancelled")
        .neq("status", "rejected"),
    ]);
    existingRegId = myReg?.id ?? null;
    registrationCount = count ?? 0;
  }

  const statusCfg =
    EVENT_STATUS_LABELS[event.status] ?? EVENT_STATUS_LABELS.registration_open;
  const isFull =
    event.registration_limit !== null &&
    event.registration_limit > 0 &&
    registrationCount >= event.registration_limit;
  const deadlinePassed = isDeadlineExpired(event.registration_deadline);
  const canRegister =
    event.status === "registration_open" &&
    event.is_registration_open &&
    !isFull &&
    !deadlinePassed;

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#A1A1AA] hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Link>

        {/* Hero Card */}
        <div className="overflow-hidden rounded-3xl border border-[#303030] bg-[#151515] shadow-2xl">
          <div className="relative border-b border-[#303030] bg-[radial-gradient(circle_at_top_right,rgba(198,40,40,0.28),transparent_60%)] p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <Badge variant="crimson">{event.category || event.event_type}</Badge>
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${statusCfg.badgeClass}`}
              >
                {statusCfg.label}
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-black tracking-tight text-white">
                  {event.title}
                </h1>
                {event.tagline && (
                  <p className="text-sm font-semibold uppercase tracking-widest text-[#C62828]">
                    {event.tagline}
                  </p>
                )}
                <p className="text-base text-[#A1A1AA] leading-relaxed">{event.description}</p>
              </div>

              <div className="shrink-0 flex flex-col gap-2 min-w-[220px]">
                {existingRegId ? (
                  <Link href="/dashboard/registrations">
                    <Button className="w-full bg-emerald-700 hover:bg-emerald-600 border-emerald-500/40">
                      <CheckCircle2 className="h-4 w-4" /> Registered • View Pass
                    </Button>
                  </Link>
                ) : canRegister ? (
                  <Link href={user ? `/dashboard/registrations?event=${event.slug}` : `/login?next=/dashboard/registrations?event=${event.slug}`}>
                    <Button size="lg" className="w-full">
                      {user ? "Register for This Event" : "Sign In to Register"}
                    </Button>
                  </Link>
                ) : (
                  <Button size="lg" variant="secondary" disabled className="w-full">
                    <AlertTriangle className="h-4 w-4" />
                    {isFull ? "Capacity Reached" : "Registration Unavailable"}
                  </Button>
                )}
                {event.registration_limit && (
                  <p className="text-center text-xs text-[#A1A1AA]">
                    {registrationCount} / {event.registration_limit} slots filled
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-10">
            {/* Key metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[#303030] bg-[#1D1D1D] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C62828]">
                  <Calendar className="h-4 w-4" /> Schedule
                </div>
                <p className="mt-2 text-sm font-semibold text-white">{event.date || "14–16 Dec 2026"}</p>
                <p className="text-xs text-[#A1A1AA]">
                  {event.time || "TBA"} {event.end_time ? `– ${event.end_time}` : ""}
                </p>
              </div>

              <div className="rounded-xl border border-[#303030] bg-[#1D1D1D] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C62828]">
                  <MapPin className="h-4 w-4" /> Venue
                </div>
                <p className="mt-2 text-sm font-semibold text-white">{event.venue || "Main Campus"}</p>
                <p className="text-xs text-[#A1A1AA]">
                  {[event.building, event.room_number].filter(Boolean).join(" • ") || "Check schedule"}
                </p>
              </div>

              <div className="rounded-xl border border-[#303030] bg-[#1D1D1D] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C62828]">
                  <Users className="h-4 w-4" /> Participation
                </div>
                <p className="mt-2 text-sm font-semibold text-white capitalize">
                  {event.registration_type === "both" ? "Individual or Team" : event.registration_type}
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  {event.is_team_event
                    ? `Team size: ${event.min_team_size || 1}–${event.max_team_size} members`
                    : "Solo entry"}
                </p>
              </div>

              <div className="rounded-xl border border-[#303030] bg-[#1D1D1D] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C62828]">
                  <Clock className="h-4 w-4" /> Deadline
                </div>
                <p className="mt-2 text-sm font-semibold text-white">
                  {event.registration_deadline
                    ? new Date(event.registration_deadline).toLocaleDateString()
                    : "13 Dec 2026"}
                </p>
                <p className="text-xs text-[#A1A1AA]">Subject to capacity</p>
              </div>
            </div>

            {/* Rules & Eligibility */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-6 space-y-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#C62828]" /> Rules & Guidelines
                </h2>
                <div className="whitespace-pre-line text-sm text-[#A1A1AA] leading-relaxed">
                  {event.rules ||
                    "1. Valid college ID and Technologia 2.0 QR pass are mandatory.\n2. Report 15 minutes prior to start time.\n3. Organisers' and judges' decisions are final."}
                </div>
              </div>

              <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-6 space-y-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[#C62828]" /> Eligibility & PR Points
                </h2>
                <p className="text-sm text-[#A1A1AA]">
                  {event.eligibility || "Open to students across all departments."}
                </p>
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div className="rounded-xl border border-amber-600/40 bg-amber-950/20 p-3 text-center">
                    <p className="text-xs font-bold text-amber-300">1st Prize</p>
                    <p className="mt-1 text-sm font-extrabold text-white">100 PR</p>
                  </div>
                  <div className="rounded-xl border border-zinc-500/40 bg-zinc-900/60 p-3 text-center">
                    <p className="text-xs font-bold text-zinc-300">2nd Prize</p>
                    <p className="mt-1 text-sm font-extrabold text-white">50 PR</p>
                  </div>
                  <div className="rounded-xl border border-orange-700/40 bg-orange-950/20 p-3 text-center">
                    <p className="text-xs font-bold text-orange-300">3rd Prize</p>
                    <p className="mt-1 text-sm font-extrabold text-white">20 PR</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
