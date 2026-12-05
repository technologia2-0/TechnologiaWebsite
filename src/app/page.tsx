import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  MapPin,
  Users,
  Megaphone,
  Award,
  Sparkles,
  Building2,
  Camera,
  Keyboard,
  Zap,
  Brain,
  Film,
  Rocket,
  Compass,
  Lock,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { DoomsdayHero } from "@/components/public/DoomsdayHero";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { getPublicFestContext } from "@/lib/public-data";
import { EVENT_STATUS_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

const EVENT_ICONS: Record<string, React.ReactNode> = {
  "quantum-keys": <Keyboard className="h-4 w-4" />,
  "infinity-imagination": <Sparkles className="h-4 w-4" />,
  "incursion-relay": <Zap className="h-4 w-4" />,
  "the-spidey-sense": <Brain className="h-4 w-4" />,
  "reality-glitch": <Film className="h-4 w-4" />,
  "the-vision-project": <Rocket className="h-4 w-4" />,
  "lost-dimensions": <Compass className="h-4 w-4" />,
  "secret-wars": <Lock className="h-4 w-4" />,
};

export default async function HomePage() {
  const {
    homepage,
    events,
    announcements,
    sponsors,
    committee,
    gallery,
    departments,
  } = await getPublicFestContext();

  const featuredEvents = events.slice(0, 8);
  const organisingDepts = departments.filter((d) => d.is_organising);
  const competingDepts = departments.filter((d) => !d.is_organising);

  return (
    <PublicShell>
      {/* Hero */}
      <DoomsdayHero
        badge={homepage.hero_badge}
        title={homepage.hero_title}
        subtitle={homepage.hero_subtitle}
        description={homepage.hero_description}
        countdownDate={homepage.countdown_date}
        datesLabel={homepage.fest_dates_label}
        venueName={homepage.venue_name}
      />

      {/* Competitions Grid (Architectural / Editorial — no repetitive AI renders) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-[#23272B] pb-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
                2026 Lineup
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Eight Competitions
              </h2>
            </div>
            <Link href="/events">
              <Button variant="outline" size="sm">
                Full Event Directory <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredEvents.map((ev, idx) => {
            const statusCfg =
              EVENT_STATUS_LABELS[ev.status] ?? EVENT_STATUS_LABELS.registration_open;
            const icon = EVENT_ICONS[ev.slug] ?? <Sparkles className="h-4 w-4" />;

            return (
              <ScrollReveal key={ev.id} delay={idx * 0.03}>
                <Link
                  href={`/events/${ev.slug}`}
                  className="group flex h-full flex-col justify-between rounded-xl doomsday-card p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#23272B] bg-[#0E1012] text-[#B8C0C8] group-hover:border-[#00A859]/50 group-hover:text-white transition-colors">
                          {icon}
                        </span>
                        <span className="font-mono text-xs text-[#687078]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${statusCfg.badgeClass}`}
                      >
                        {statusCfg.label}
                      </span>
                    </div>

                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#9BA3AB]">
                      {ev.category || ev.event_type}
                    </span>
                    <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-bold tracking-tight text-[#F5F6F7] group-hover:text-white">
                      {ev.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#9BA3AB] line-clamp-3 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 space-y-2 border-t border-[#23272B] text-xs text-[#9BA3AB]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#687078]" />
                      <span>
                        {ev.date || "14–16 Dec 2026"} {ev.time ? `• ${ev.time}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#687078]" />
                      <span className="truncate">{ev.venue || "Main Campus"}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[#B8C0C8]">
                        <Users className="h-3.5 w-3.5 text-[#687078]" />
                        {ev.registration_type === "individual"
                          ? "Individual"
                          : ev.registration_type === "team"
                          ? `Team (${ev.min_team_size}-${ev.max_team_size})`
                          : "Solo / Team"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#00A859]">
                        Explore <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* About Technologia */}
      <section className="border-y border-[#23272B] bg-[#0E1012] py-20">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
              About the Festival
            </p>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-bold tracking-tight text-white">
              {homepage.about_title}
            </h2>
            <p className="text-base text-[#9BA3AB] leading-relaxed">
              {homepage.about_description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-5">
                <h3 className="text-sm font-semibold text-[#F5F6F7]">Vision</h3>
                <p className="mt-2 text-xs text-[#9BA3AB] leading-relaxed">{homepage.vision_text}</p>
              </div>
              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-5">
                <h3 className="text-sm font-semibold text-[#F5F6F7]">Mission</h3>
                <p className="mt-2 text-xs text-[#9BA3AB] leading-relaxed">
                  {homepage.mission_text}
                </p>
              </div>
            </div>
            <div className="pt-2">
              <Link href="/about">
                <Button variant="outline" size="sm">Read More →</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            {[
              { label: "Competitions", value: "08", sub: "Technical, AI & Mystery" },
              { label: "Host Depts", value: "03", sub: "CS • IT • DS Alliance" },
              { label: "Duration", value: "3 Days", sub: "14–16 December 2026" },
              { label: "Operations", value: "QR + PDF", sub: "Passes & Certificates" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[#23272B] bg-[#131619] p-5"
              >
                <div className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-white">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs font-medium text-[#B8C0C8]">
                  {stat.label}
                </div>
                <div className="mt-1 text-xs text-[#687078]">{stat.sub}</div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* Organising & Competing Departments */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
                Departments
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
                Organising & Participating
              </h2>
            </div>
            <Link href="/departments">
              <Button variant="ghost" size="sm">PR & Trophy Rules →</Button>
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {organisingDepts.map((dept) => (
            <div
              key={dept.code}
              className="rounded-xl border border-[#23272B] bg-[#131619] p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <Badge variant="outline">Organising Host</Badge>
                <Building2 className="h-4 w-4 text-[#9BA3AB]" />
              </div>
              <h3 className="text-lg font-bold text-white">
                {dept.name} ({dept.code})
              </h3>
              <p className="text-sm text-[#9BA3AB]">{dept.description}</p>
              <p className="text-xs text-[#687078] pt-2 border-t border-[#23272B]">
                Individual awards eligible • Excluded from Best Dept Trophy
              </p>
            </div>
          ))}
        </div>

        {competingDepts.length > 0 && (
          <div className="mt-5 rounded-xl border border-[#23272B] bg-[#0E1012] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="h-5 w-5 text-[#00A859]" />
              <div>
                <p className="text-sm font-semibold text-white">
                  Best Department Trophy Competitors
                </p>
                <p className="text-xs text-[#9BA3AB]">
                  {competingDepts.map((d) => d.name).join(" • ")}
                </p>
              </div>
            </div>
            <Link href="/leaderboard">
              <Button size="sm" variant="outline">
                Leaderboard
              </Button>
            </Link>
          </div>
        )}
      </section>

      {/* Announcements */}
      <section className="border-y border-[#23272B] bg-[#0E1012] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
                Updates
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
                Announcements
              </h2>
            </div>
            <Link href="/announcements">
              <Button variant="outline" size="sm">
                View All →
              </Button>
            </Link>
          </div>

          {announcements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {announcements.slice(0, 3).map((item) => (
                <div key={item.id} className="rounded-xl border border-[#23272B] bg-[#131619] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant={item.priority === "urgent" ? "warning" : "emerald"}>
                      <Megaphone className="h-3 w-3" />
                      {item.priority || item.type || "Notice"}
                    </Badge>
                    <span className="text-xs text-[#687078]">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#9BA3AB] line-clamp-3">
                    {item.description || item.content}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-[#23272B] bg-[#131619] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Megaphone className="h-6 w-6 text-[#00A859]" />
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Technologia 2.0 Registrations Open
                  </h3>
                  <p className="text-sm text-[#9BA3AB]">
                    Create one student account to register across all 8 competitions (14–16 Dec 2026).
                  </p>
                </div>
              </div>
              <Link href="/register">
                <Button size="sm">Register Now</Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Sponsors */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
              Partners
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-white">
              Sponsors
            </h2>
          </div>
          <Link href="/sponsors">
            <Button variant="ghost" size="sm">
              All Sponsors →
            </Button>
          </Link>
        </div>

        {sponsors.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {sponsors.map((sp) => (
              <a
                key={sp.id}
                href={sp.website_url || "#"}
                target={sp.website_url ? "_blank" : undefined}
                rel="noreferrer"
                className="flex flex-col items-center justify-center rounded-xl border border-[#23272B] bg-[#131619] p-5 text-center hover:border-[#3B4249] transition-colors"
              >
                {sp.logo_url ? (
                  <Image
                    src={sp.logo_url}
                    alt={sp.name}
                    width={96}
                    height={48}
                    className="h-12 w-auto object-contain mb-3"
                  />
                ) : (
                  <Sparkles className="h-7 w-7 text-[#9BA3AB] mb-2" />
                )}
                <span className="text-xs font-semibold text-white">{sp.name}</span>
                <span className="mt-1 text-[10px] uppercase tracking-wider text-[#687078]">
                  {sp.category}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#23272B] bg-[#0E1012] p-8 text-center">
            <p className="text-sm text-[#9BA3AB]">
              Sponsorship roster managed from the Admin Portal.{" "}
              <Link href="/contact" className="text-[#00A859] font-medium hover:underline">
                Partner with us →
              </Link>
            </p>
          </div>
        )}
      </section>

      {/* Gallery & Committee */}
      <section className="border-t border-[#23272B] bg-[#0E1012] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
                  Media
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                  Gallery
                </h2>
              </div>
              <Link href="/gallery" className="text-xs font-medium text-[#00A859] hover:underline">
                View All →
              </Link>
            </div>
            {gallery.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {gallery.slice(0, 4).map((g) => (
                  <div
                    key={g.id}
                    className="relative aspect-video overflow-hidden rounded-xl border border-[#23272B] bg-[#131619]"
                  >
                    <Image
                      src={g.url}
                      alt={g.title || g.event_name || "Technologia Gallery"}
                      fill
                      loading="lazy"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#23272B] bg-[#131619] p-10 text-center">
                <Camera className="h-7 w-7 text-[#9BA3AB] mb-3" />
                <p className="text-sm font-medium text-white">Event Highlights</p>
                <p className="mt-1 text-xs text-[#9BA3AB]">
                  Photos published by the media team appear here automatically.
                </p>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#9BA3AB]">
                  Team
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                  Organising Committee
                </h2>
              </div>
              <Link href="/committee" className="text-xs font-medium text-[#00A859] hover:underline">
                Full Team →
              </Link>
            </div>
            {committee.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {committee.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 rounded-xl border border-[#23272B] bg-[#131619] p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#23272B] bg-[#0E1012] font-semibold text-xs text-[#B8C0C8]">
                      {m.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{m.name}</p>
                      <p className="truncate text-xs text-[#00A859]">{m.designation}</p>
                      <p className="truncate text-[11px] text-[#9BA3AB]">{m.department}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#23272B] bg-[#131619] p-10 text-center">
                <Users className="h-7 w-7 text-[#9BA3AB] mb-3" />
                <p className="text-sm font-medium text-white">CS, IT & DS Core Committee</p>
                <p className="mt-1 text-xs text-[#9BA3AB]">
                  Managed dynamically by fest administrators via /admin/committee.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
