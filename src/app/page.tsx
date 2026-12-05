import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Users,
  Megaphone,
  Award,
  Sparkles,
  Building2,
  Camera,
  ShieldCheck,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { DoomsdayHero } from "@/components/public/DoomsdayHero";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { getPublicFestContext } from "@/lib/public-data";
import { EVENT_STATUS_LABELS, getEventArtwork } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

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
      {/* 1-7: Navbar, Hero, Doomsday Character + Portal, Countdown, Dates & Venue, CTAs */}
      <DoomsdayHero
        badge={homepage.hero_badge}
        title={homepage.hero_title}
        subtitle={homepage.hero_subtitle}
        description={homepage.hero_description}
        countdownDate={homepage.countdown_date}
        datesLabel={homepage.fest_dates_label}
        venueName={homepage.venue_name}
      />

      {/* 8: Eight Signature Event Arenas with Unique Artwork */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
                EIGHT MULTIVERSE ARENAS
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-black text-metallic">
                Featured Competitions
              </h2>
            </div>
            <Link href="/events">
              <Button variant="outline">
                Explore All Events <ArrowRight className="h-4 w-4 text-[#00C853]" />
              </Button>
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredEvents.map((ev, idx) => {
            const statusCfg =
              EVENT_STATUS_LABELS[ev.status] ?? EVENT_STATUS_LABELS.registration_open;
            const art = getEventArtwork(ev.slug);
            const cover = ev.banner_url || art.image;

            return (
              <ScrollReveal key={ev.id} delay={idx * 0.04}>
                <Link
                  href={`/events/${ev.slug}`}
                  className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl doomsday-card"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden border-b border-[#26372C] bg-[#0A120D]">
                      <Image
                        src={cover}
                        alt={ev.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        loading="lazy"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#101B14] via-[#101B14]/30 to-transparent" />
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="rounded-md border border-[#AEB8B1]/25 bg-[#050806]/80 px-2 py-0.5 font-mono text-[10px] font-bold tracking-widest text-[#AEB8B1] backdrop-blur-sm">
                          {art.code}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${statusCfg.badgeClass}`}
                        >
                          {statusCfg.label}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 pb-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#00C853]">
                        {ev.category || ev.event_type}
                      </span>
                      <h3 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-extrabold tracking-tight text-[#F5F7F5] group-hover:text-[#39FF88] transition-colors">
                        {ev.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#A3ADA5] line-clamp-3 leading-relaxed">
                        {ev.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-3 space-y-2 border-t border-[#26372C]/70 text-xs text-[#A3ADA5]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#00C853]" />
                      <span>
                        {ev.date || "14–16 Dec 2026"} {ev.time ? `• ${ev.time}` : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-[#00C853]" />
                      <span className="truncate">{ev.venue || "Main Campus"}</span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[#AEB8B1]">
                        <Users className="h-3.5 w-3.5 text-[#00C853]" />
                        {ev.registration_type === "individual"
                          ? "Individual"
                          : ev.registration_type === "team"
                          ? `Team (${ev.min_team_size}-${ev.max_team_size})`
                          : "Individual / Team"}
                      </span>
                      <span className="font-semibold text-[#39FF88]">Explore Event →</span>
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* 9: About Technologia */}
      <section className="border-y border-[#26372C] bg-[#0A120D]/80 py-20 backdrop-blur-sm">
        <ScrollReveal className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
              THE MISSION PROTOCOL
            </p>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-3xl sm:text-4xl font-black text-metallic">
              {homepage.about_title}
            </h2>
            <p className="text-base text-[#A3ADA5] leading-relaxed">
              {homepage.about_description}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl border border-[#26372C] bg-[#101B14] p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#F5F7F5]">
                  Our Vision
                </h3>
                <p className="mt-2 text-xs text-[#A3ADA5] leading-relaxed">{homepage.vision_text}</p>
              </div>
              <div className="rounded-xl border border-[#26372C] bg-[#101B14] p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#F5F7F5]">
                  Our Mission
                </h3>
                <p className="mt-2 text-xs text-[#A3ADA5] leading-relaxed">
                  {homepage.mission_text}
                </p>
              </div>
            </div>
            <div className="pt-2">
              <Link href="/about">
                <Button variant="outline">Read More About Technologia 2.0 →</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {[
              { label: "Flagship Events", value: "08", sub: "Technical, AI & Mystery" },
              { label: "Organising Depts", value: "03", sub: "CS • IT • DS Alliance" },
              { label: "Fest Duration", value: "3 Days", sub: "14–16 December 2026" },
              { label: "Verified Passes", value: "QR + PDF", sub: "Live Attendance & Certs" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-[#101B14] p-5 emerald-glow-border"
              >
                <div className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-black text-[#F5F7F5]">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs font-bold uppercase tracking-wider text-[#00C853]">
                  {stat.label}
                </div>
                <div className="mt-1 text-xs text-[#A3ADA5]">{stat.sub}</div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* 10: Participating & Organising Departments */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
                DEPARTMENTAL ALLIANCE
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-metallic">
                Organising & Competing Departments
              </h2>
            </div>
            <Link href="/departments">
              <Button variant="ghost">Department Rules & PR System →</Button>
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {organisingDepts.map((dept) => (
            <div
              key={dept.code}
              className="rounded-2xl border border-[#00C853]/35 bg-[#101B14] p-6 transition-colors hover:border-[#00C853]/70"
            >
              <div className="flex items-center justify-between mb-3">
                <Badge variant="emerald">Organising Host</Badge>
                <Building2 className="h-5 w-5 text-[#00C853]" />
              </div>
              <h3 className="text-xl font-bold text-[#F5F7F5]">
                {dept.name} ({dept.code})
              </h3>
              <p className="mt-2 text-sm text-[#A3ADA5]">{dept.description}</p>
              <p className="mt-4 text-xs text-[#AEB8B1]">
                Students win individual awards; department excluded from Best Dept Trophy for fairness.
              </p>
            </div>
          ))}
        </div>

        {competingDepts.length > 0 && (
          <div className="mt-6 rounded-2xl border border-[#26372C] bg-[#0A120D] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Award className="h-5 w-5 text-[#00C853]" />
              <div>
                <p className="text-sm font-bold text-[#F5F7F5]">
                  Eligible for Best Department Trophy
                </p>
                <p className="text-xs text-[#A3ADA5]">
                  {competingDepts.map((d) => d.name).join(" • ")}
                </p>
              </div>
            </div>
            <Link href="/leaderboard">
              <Button size="sm" variant="outline">
                View Leaderboard
              </Button>
            </Link>
          </div>
        )}
      </section>

      {/* 11: Important Announcements */}
      <section className="border-y border-[#26372C] bg-[#0A120D]/65 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
                LIVE TRANSMISSIONS
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-metallic">
                Important Announcements
              </h2>
            </div>
            <Link href="/announcements">
              <Button variant="outline" size="sm">
                All Announcements →
              </Button>
            </Link>
          </div>

          {announcements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {announcements.slice(0, 3).map((item) => (
                <div key={item.id} className="rounded-2xl border border-[#26372C] bg-[#101B14] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <Badge variant={item.priority === "urgent" ? "warning" : "emerald"}>
                      <Megaphone className="h-3 w-3" />
                      {item.priority || item.type || "Notice"}
                    </Badge>
                    <span className="text-xs text-[#A3ADA5]">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#F5F7F5]">{item.title}</h3>
                  <p className="mt-2 text-sm text-[#A3ADA5] line-clamp-3">
                    {item.description || item.content}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#26372C] bg-[#101B14] p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Megaphone className="h-8 w-8 text-[#00C853]" />
                <div>
                  <h3 className="text-base font-bold text-[#F5F7F5]">
                    Technologia 2.0 Registrations Are Open
                  </h3>
                  <p className="text-sm text-[#A3ADA5]">
                    Create your unified student account to compete across all 8 arenas (14–16 Dec 2026).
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

      {/* 12: Sponsors Preview */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
              STRATEGIC PARTNERS
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-metallic">
              Sponsors & Collaborators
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
                className="flex flex-col items-center justify-center rounded-2xl border border-[#26372C] bg-[#101B14] p-5 text-center hover:border-[#00C853]/60 transition-colors"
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
                  <Sparkles className="h-8 w-8 text-[#00C853] mb-2" />
                )}
                <span className="text-xs font-bold text-[#F5F7F5]">{sp.name}</span>
                <span className="mt-1 text-[10px] uppercase tracking-wider text-[#A3ADA5]">
                  {sp.category}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#26372C] bg-[#0A120D] p-8 text-center">
            <p className="text-sm text-[#A3ADA5]">
              Sponsorship roster managed live from the Technologia 2.0 Admin Portal.{" "}
              <Link href="/contact" className="text-[#39FF88] font-semibold hover:underline">
                Partner with us →
              </Link>
            </p>
          </div>
        )}
      </section>

      {/* 13 & 14: Gallery Preview + Committee Preview */}
      <section className="border-t border-[#26372C] bg-[#0A120D]/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
                  VISUAL ARCHIVES
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-metallic">
                  Gallery Preview
                </h2>
              </div>
              <Link href="/gallery" className="text-xs font-semibold text-[#39FF88] hover:underline">
                View All →
              </Link>
            </div>
            {gallery.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {gallery.slice(0, 4).map((g) => (
                  <div
                    key={g.id}
                    className="relative aspect-video overflow-hidden rounded-xl border border-[#26372C] bg-[#101B14]"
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
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#26372C] bg-[#101B14] p-10 text-center">
                <Camera className="h-8 w-8 text-[#00C853] mb-3" />
                <p className="text-sm font-semibold text-[#F5F7F5]">Event Highlights & Albums</p>
                <p className="mt-1 text-xs text-[#A3ADA5]">
                  Photos uploaded by the media team appear here automatically.
                </p>
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
                  COMMAND LEADERSHIP
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-metallic">
                  Organising Committee
                </h2>
              </div>
              <Link href="/committee" className="text-xs font-semibold text-[#39FF88] hover:underline">
                Full Team →
              </Link>
            </div>
            {committee.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {committee.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 rounded-xl border border-[#26372C] bg-[#101B14] p-4"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#00C853]/50 bg-[#0A120D] font-bold text-[#39FF88]">
                      {m.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#F5F7F5]">{m.name}</p>
                      <p className="truncate text-xs text-[#00C853]">{m.designation}</p>
                      <p className="truncate text-[11px] text-[#A3ADA5]">{m.department}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#26372C] bg-[#101B14] p-10 text-center">
                <ShieldCheck className="h-8 w-8 text-[#00C853] mb-3" />
                <p className="text-sm font-semibold text-[#F5F7F5]">CS, IT & DS Core Committee</p>
                <p className="mt-1 text-xs text-[#A3ADA5]">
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
