import { createClient } from "@/utils/supabase/server";
import { CORE_EIGHT_EVENTS_SEED, FEST_INFO, isDepartmentTrophyEligible } from "@/lib/constants";
import type { EventRecord } from "@/types/database";

export async function getPublicFestContext() {
  const supabase = await createClient();

  const [
    { data: homepage },
    { data: settings },
    { data: events },
    { data: announcements },
    { data: sponsors },
    { data: committee },
    { data: gallery },
    { data: departments },
  ] = await Promise.all([
    supabase.from("homepage_content").select("*").eq("id", 1).maybeSingle(),
    supabase.from("platform_settings").select("*").limit(1).maybeSingle(),
    supabase
      .from("events")
      .select("*")
      .neq("publication_status", "archived")
      .order("date", { ascending: true }),
    supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("sponsors").select("*").order("priority", { ascending: true }).limit(12),
    supabase.from("committee_members").select("*").order("priority", { ascending: true }).limit(12),
    supabase.from("gallery_items").select("*").order("created_at", { ascending: false }).limit(8),
    supabase.from("departments").select("*").order("is_organising", { ascending: false }),
  ]);

  const normalizedEvents: EventRecord[] =
    events && events.length > 0
      ? (events as EventRecord[]).map((ev) => ({
          ...ev,
          slug: ev.slug || ev.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          status: ev.status || (ev.is_registration_open ? "registration_open" : "registration_closed"),
          registration_type: ev.registration_type || (ev.is_team_event ? "team" : "individual"),
        }))
      : CORE_EIGHT_EVENTS_SEED.map((seed, idx) => ({
          id: `seed-${idx + 1}`,
          slug: seed.slug,
          title: seed.title,
          tagline: seed.tagline,
          description: seed.description,
          event_type: "technical",
          category: seed.category,
          status: "registration_open",
          registration_type: seed.registration_type,
          is_team_event: seed.registration_type !== "individual",
          min_team_size: seed.registration_type === "team" ? 2 : 1,
          max_team_size: seed.registration_type === "individual" ? 1 : 4,
          registration_limit: 100,
          is_registration_open: true,
          is_featured: true,
          banner_url: null,
          event_logo_url: null,
          rules: null,
          eligibility: "Open to all college students.",
          venue: seed.venue,
          building: "Main Campus",
          room_number: null,
          date: seed.date,
          time: seed.time,
          end_time: null,
          registration_deadline: null,
          coordinator_id: null,
          faculty_coordinator: null,
          publication_status: "published",
          result_status: "pending",
          certificate_eligibility: "participants_and_winners",
          prize_details: { first: "100 PR Points", second: "50 PR Points", third: "20 PR Points" },
          faqs: null,
          event_config: { highlights: seed.highlights },
          created_at: new Date().toISOString(),
        }));

  return {
    homepage: {
      fest_name: homepage?.fest_name || FEST_INFO.name,
      fest_theme: homepage?.fest_theme || FEST_INFO.theme,
      hero_badge: homepage?.hero_badge || "CS × IT × DS PRESENT",
      hero_title: homepage?.hero_title || FEST_INFO.name,
      hero_subtitle:
        homepage?.hero_subtitle ||
        "AVENGERS: DOOMSDAY — WHEN WORLDS COLLIDE, ONLY PRECISION SURVIVES",
      hero_description:
        homepage?.hero_description ||
        "An interdepartmental technical festival uniting Computer Science, Information Technology, and Data Science across eight high-stakes competitions.",
      countdown_date: homepage?.countdown_date || FEST_INFO.startDateISO,
      fest_dates_label: homepage?.fest_dates_label || FEST_INFO.datesLabel,
      venue_name: homepage?.venue_name || FEST_INFO.venue,
      about_title: homepage?.about_title || "About Technologia 2.0",
      about_description:
        homepage?.about_description ||
        "Technologia 2.0 is the flagship interdepartmental technical festival organised collaboratively by Computer Science, Information Technology, and Data Science.",
      vision_text:
        homepage?.vision_text ||
        "To build a high-impact technical ecosystem where analytical skill, creativity, and engineering discipline converge.",
      mission_text:
        homepage?.mission_text ||
        "To empower students across every department through transparent competition, seamless digital operations, and verified recognition.",
    },
    settings: settings ?? {
      contact_email: "technologia@college.edu",
      contact_phone: "+91 98765 43210",
      address: "Main Engineering Campus, CS / IT / DS Block",
      leaderboard_published: false,
      current_fest_day: 1,
    },
    events: normalizedEvents,
    announcements: announcements ?? [],
    sponsors: (sponsors ?? []).filter((s) => s.is_public !== false),
    committee: (committee ?? []).filter((c) => c.visibility !== "hidden" && c.is_active !== false),
    gallery: (gallery ?? []).filter((g) => g.visibility !== "hidden"),
    departments:
      departments && departments.length > 0
        ? departments
        : [
            { code: "CS", name: "Computer Science", short_name: "CS", is_organising: true, is_trophy_eligible: false, description: "Systems, Algorithms & AI" },
            { code: "IT", name: "Information Technology", short_name: "IT", is_organising: true, is_trophy_eligible: false, description: "Web, Cloud & Security" },
            { code: "DS", name: "Data Science", short_name: "DS", is_organising: true, is_trophy_eligible: false, description: "ML, Analytics & Modelling" },
          ],
  };
}

export async function getLeaderboardData() {
  const supabase = await createClient();

  const [{ data: settings }, { data: prRows }, { data: resultsRows }] = await Promise.all([
    supabase.from("platform_settings").select("leaderboard_published, current_fest_day").limit(1).maybeSingle(),
    supabase.from("pr_points").select("*"),
    supabase
      .from("results")
      .select("*, profiles(department, department_code, full_name), events(title, slug)")
      .eq("is_locked", true),
  ]);

  const deptTotals = new Map<
    string,
    {
      department: string;
      totalPoints: number;
      winsCount: number;
      isOrganising: boolean;
      isTrophyEligible: boolean;
    }
  >();

  if (prRows && prRows.length > 0) {
    for (const row of prRows) {
      const code = String(row.department_code || "OTHER").toUpperCase();
      const existing = deptTotals.get(code) ?? {
        department: code,
        totalPoints: 0,
        winsCount: 0,
        isOrganising: !isDepartmentTrophyEligible(code),
        isTrophyEligible: isDepartmentTrophyEligible(code),
      };
      existing.totalPoints += Number(row.points || 0);
      existing.winsCount += 1;
      deptTotals.set(code, existing);
    }
  } else if (resultsRows && resultsRows.length > 0) {
    for (const r of resultsRows) {
      const prof = r.profiles as { department_code?: string; department?: string } | null;
      const code = String(prof?.department_code || prof?.department || "OTHER").toUpperCase();
      const existing = deptTotals.get(code) ?? {
        department: code,
        totalPoints: 0,
        winsCount: 0,
        isOrganising: !isDepartmentTrophyEligible(code),
        isTrophyEligible: isDepartmentTrophyEligible(code),
      };
      existing.totalPoints += Number(r.points_awarded || 0);
      existing.winsCount += 1;
      deptTotals.set(code, existing);
    }
  }

  const allStandings = Array.from(deptTotals.values()).sort((a, b) => b.totalPoints - a.totalPoints);

  return {
    isPublished: Boolean(settings?.leaderboard_published),
    currentDay: Number(settings?.current_fest_day ?? 1),
    eligibleStandings: allStandings.filter((d) => d.isTrophyEligible),
    organisingStandings: allStandings.filter((d) => d.isOrganising),
    results: resultsRows ?? [],
  };
}
