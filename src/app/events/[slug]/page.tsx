import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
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
import { EVENT_STATUS_LABELS, getEventArtwork } from "@/lib/constants";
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
  const art = getEventArtwork(event.slug);
  const cover = event.banner_url || art.image;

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
          className="inline-flex items-center gap-2 text-sm font-medium text-[#9BA3AB] hover:text-[#34D399] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Link>

        {/* Hero Card */}
        <div className="overflow-hidden rounded-3xl border border-[#23272B] bg-[#0E1012] shadow-2xl">
          <div className="relative border-b border-[#23272B] p-6 sm:p-10">
            <Image
              src={cover}
              alt={event.title}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-20 saturate-[0.3]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070809] via-[#070809]/92 to-[#0E1012]/70" />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <Badge variant="emerald">{event.category || event.event_type}</Badge>
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${statusCfg.badgeClass}`}
                >
                  {statusCfg.label}
                </span>
                <span className="font-mono text-xs text-[#B8C0C8]">{art.code}</span>
              </div>

              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-5xl font-black tracking-tight text-metallic">
                    {event.title}
                  </h1>
                  {event.tagline && (
                    <p className="text-sm font-semibold uppercase tracking-widest text-[#00A859]">
                      {event.tagline}
                    </p>
                  )}
                  <p className="text-base text-[#9BA3AB] leading-relaxed">{event.description}</p>
                </div>

                <div className="shrink-0 flex flex-col gap-2 min-w-[220px]">
                  {existingRegId ? (
                    <Link href="/dashboard/registrations">
                      <Button className="w-full">
                        <CheckCircle2 className="h-4 w-4" /> Registered • View Pass
                      </Button>
                    </Link>
                  ) : canRegister ? (
                    <Link
                      href={
                        user
                          ? `/dashboard/registrations?event=${event.slug}`
                          : `/login?next=/dashboard/registrations?event=${event.slug}`
                      }
                    >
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
                    <p className="text-center text-xs text-[#9BA3AB]">
                      {registrationCount} / {event.registration_limit} slots filled
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00A859]">
                  <Calendar className="h-4 w-4" /> Schedule
                </div>
                <p className="mt-2 text-sm font-semibold text-[#F5F7F5]">
                  {event.date || "14–16 Dec 2026"}
                </p>
                <p className="text-xs text-[#9BA3AB]">
                  {event.time || "TBA"} {event.end_time ? `– ${event.end_time}` : ""}
                </p>
              </div>

              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00A859]">
                  <MapPin className="h-4 w-4" /> Venue
                </div>
                <p className="mt-2 text-sm font-semibold text-[#F5F7F5]">
                  {event.venue || "Main Campus"}
                </p>
                <p className="text-xs text-[#9BA3AB]">
                  {[event.building, event.room_number].filter(Boolean).join(" • ") || "Check schedule"}
                </p>
              </div>

              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00A859]">
                  <Users className="h-4 w-4" /> Participation
                </div>
                <p className="mt-2 text-sm font-semibold text-[#F5F7F5] capitalize">
                  {event.registration_type === "both"
                    ? "Individual or Team"
                    : event.registration_type}
                </p>
                <p className="text-xs text-[#9BA3AB]">
                  {event.is_team_event
                    ? `Team size: ${event.min_team_size || 1}–${event.max_team_size} members`
                    : "Solo entry"}
                </p>
              </div>

              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00A859]">
                  <Clock className="h-4 w-4" /> Deadline
                </div>
                <p className="mt-2 text-sm font-semibold text-[#F5F7F5]">
                  {event.registration_deadline
                    ? new Date(event.registration_deadline).toLocaleDateString()
                    : "13 Dec 2026"}
                </p>
                <p className="text-xs text-[#9BA3AB]">Subject to capacity</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-3">
                <h2 className="text-lg font-bold text-[#F5F7F5] flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#00A859]" /> Rules & Guidelines
                </h2>
                <div className="whitespace-pre-line text-sm text-[#9BA3AB] leading-relaxed">
                  {event.rules ||
                    "1. Valid college ID and Technologia 2.0 QR pass are mandatory.\n2. Report 15 minutes prior to start time.\n3. Organisers' and judges' decisions are final."}
                </div>
              </div>

              <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#F5F7F5] flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-[#00A859]" /> Eligibility & PR Points
                </h2>
                <p className="text-sm text-[#9BA3AB]">
                  {event.eligibility || "Open to students across all departments."}
                </p>
                <div className="grid grid-cols-3 gap-3 pt-1">
                  <div className="rounded-xl border border-[#00A859]/50 bg-[#0E1012] p-3 text-center">
                    <p className="text-xs font-bold text-[#34D399]">1st Prize</p>
                    <p className="mt-1 text-sm font-extrabold text-[#F5F7F5]">100 PR</p>
                  </div>
                  <div className="rounded-xl border border-[#B8C0C8]/35 bg-[#0E1012] p-3 text-center">
                    <p className="text-xs font-bold text-[#B8C0C8]">2nd Prize</p>
                    <p className="mt-1 text-sm font-extrabold text-[#F5F7F5]">50 PR</p>
                  </div>
                  <div className="rounded-xl border border-[#23272B] bg-[#0E1012] p-3 text-center">
                    <p className="text-xs font-bold text-[#9BA3AB]">3rd Prize</p>
                    <p className="mt-1 text-sm font-extrabold text-[#F5F7F5]">20 PR</p>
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
