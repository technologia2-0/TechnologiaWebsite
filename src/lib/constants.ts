import type { EventStatus, StaffRoleKey } from "@/types/database";

export const FEST_INFO = {
  name: "TECHNOLOGIA 2.0",
  theme: "Avengers: Doomsday",
  datesLabel: "14–16 December 2026",
  startDateISO: "2026-12-14T09:00:00+05:30",
  endDateISO: "2026-12-16T18:30:00+05:30",
  venue: "Main Engineering Campus • Auditorium & Tech Labs",
  organisingDepartments: ["CS", "IT", "DS"] as const,
};

export const PR_POINTS_MAP: Record<string, number> = {
  first: 100,
  second: 50,
  third: 20,
  participation: 0,
};

export const ORGANISING_DEPARTMENT_CODES = new Set(["CS", "IT", "DS"]);

export function isDepartmentTrophyEligible(deptCode: string | null | undefined): boolean {
  if (!deptCode) return false;
  return !ORGANISING_DEPARTMENT_CODES.has(deptCode.trim().toUpperCase());
}

export const EVENT_STATUS_LABELS: Record<EventStatus, { label: string; badgeClass: string }> = {
  upcoming: {
    label: "Upcoming",
    badgeClass: "bg-[#101B14] text-[#AEB8B1] border-[#26372C]",
  },
  registration_open: {
    label: "Registration Open",
    badgeClass: "bg-[#008F52]/25 text-[#39FF88] border-[#00C853]/60",
  },
  registration_closed: {
    label: "Registration Closed",
    badgeClass: "bg-amber-950/70 text-amber-300 border-amber-600/50",
  },
  full: {
    label: "Full",
    badgeClass: "bg-amber-950/80 text-amber-200 border-amber-500/60",
  },
  live: {
    label: "Live Now",
    badgeClass: "bg-[#00C853]/25 text-[#39FF88] border-[#39FF88]/70",
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-[#0A120D] text-[#A3ADA5] border-[#26372C]",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-zinc-900 text-zinc-400 border-zinc-700",
  },
};

export const EVENT_ARTWORK_BY_SLUG: Record<
  string,
  { image: string; code: string; accentHint: string }
> = {
  "quantum-keys": {
    image: "/images/events/quantum-keys.webp",
    code: "SECTOR 01",
    accentHint: "WPM & Precision Protocol",
  },
  "infinity-imagination": {
    image: "/images/events/infinity-imagination.webp",
    code: "SECTOR 02",
    accentHint: "Generative AI Forge",
  },
  "incursion-relay": {
    image: "/images/events/incursion-relay.webp",
    code: "SECTOR 03",
    accentHint: "Temporal Signal Relay",
  },
  "the-spidey-sense": {
    image: "/images/events/the-spidey-sense.webp",
    code: "SECTOR 04",
    accentHint: "Neural Trivia Matrix",
  },
  "reality-glitch": {
    image: "/images/events/reality-glitch.webp",
    code: "SECTOR 05",
    accentHint: "Multiverse Reel Craft",
  },
  "the-vision-project": {
    image: "/images/events/the-vision-project.webp",
    code: "SECTOR 06",
    accentHint: "Venture Architecture",
  },
  "lost-dimensions": {
    image: "/images/events/lost-dimensions.webp",
    code: "SECTOR 07",
    accentHint: "Cryptographic Hunt",
  },
  "secret-wars": {
    image: "/images/events/secret-wars.webp",
    code: "SECTOR 08",
    accentHint: "Classified Directive",
  },
};

export function getEventArtwork(slug: string) {
  return (
    EVENT_ARTWORK_BY_SLUG[slug] ?? {
      image: "/images/doomsday-multiverse-bg.webp",
      code: "ARENA",
      accentHint: "Technologia 2.0",
    }
  );
}

export const COMMITTEE_GROUPS = [
  "Chairperson",
  "Vice Chairpersons",
  "Event Heads",
  "Event Co-heads",
  "Core Advisory",
  "Logistics",
  "PR Team",
  "Technical Team",
  "Management Team",
  "Anchoring Team",
  "Volunteers",
] as const;

export const DEPARTMENT_OPTIONS = [
  { code: "CS", label: "Computer Science (CS)", organising: true },
  { code: "IT", label: "Information Technology (IT)", organising: true },
  { code: "DS", label: "Data Science (DS)", organising: true },
  { code: "EXTC", label: "Electronics & Telecommunication (EXTC)", organising: false },
  { code: "MECH", label: "Mechanical Engineering (MECH)", organising: false },
  { code: "CIVIL", label: "Civil Engineering (CIVIL)", organising: false },
  { code: "OTHER", label: "Other / External Department", organising: false },
] as const;

export const STAFF_ROLE_OPTIONS: Array<{ key: StaffRoleKey; label: string }> = [
  { key: "super_admin", label: "Super Admin" },
  { key: "chairperson", label: "Chairperson" },
  { key: "vcp", label: "Vice Chairperson (VCP)" },
  { key: "event_head", label: "Event Head" },
  { key: "coordinator", label: "Event Coordinator" },
  { key: "core_advisory", label: "Core Advisory" },
  { key: "logistics", label: "Logistics Team" },
  { key: "pr_team", label: "PR Team" },
  { key: "volunteer", label: "Attendance Volunteer" },
  { key: "student", label: "Student" },
];

export const CORE_EIGHT_EVENTS_SEED = [
  {
    slug: "quantum-keys",
    title: "QUANTUM KEYS",
    category: "Typing Competition",
    tagline: "Velocity Meets Precision Under Multiversal Pressure",
    description:
      "A competitive typing showdown evaluating net words-per-minute (WPM), keystroke accuracy, and error control across high-pressure technical sprints.",
    registration_type: "individual" as const,
    date: "2026-12-14",
    time: "10:30",
    venue: "CS Lab Complex 1",
    highlights: ["Individual registration", "WPM & accuracy evaluation", "Error tracking", "Event leaderboard & winners"],
  },
  {
    slug: "infinity-imagination",
    title: "INFINITY IMAGINATION",
    category: "AI Creativity",
    tagline: "Prompt Engineering & Generative Visual Mastery",
    description:
      "Create striking posters and artwork using AI prompts. Present your prompt craft, visual coherence, and Avengers: Doomsday-inspired originality.",
    registration_type: "both" as const,
    date: "2026-12-14",
    time: "13:30",
    venue: "Data Science Studio",
    highlights: ["Image & prompt submission", "Submission deadline enforcement", "Judge scoring rubric", "Winner management"],
  },
  {
    slug: "incursion-relay",
    title: "INCURSION RELAY",
    category: "Fun / Entertainment",
    tagline: "Beat the Clock Before the Multiverse Collapses",
    description:
      "A dynamic pass-the-parcel-style competition where participants must conquer rapid-fire challenges the instant the music stops.",
    registration_type: "both" as const,
    date: "2026-12-15",
    time: "11:00",
    venue: "Central Quad Arena",
    highlights: ["Individual or group rounds", "Live elimination tasks", "Round-wise progression", "Instant fun challenges"],
  },
  {
    slug: "the-spidey-sense",
    title: "THE SPIDEY SENSE",
    category: "Quiz Competition",
    tagline: "Sharp Instincts Across Tech, Trivia & Brainrot",
    description:
      "Test your reflexes and intellect across general knowledge, emerging tech, lateral puzzles, and internet culture in a multi-round quiz.",
    registration_type: "both" as const,
    date: "2026-12-15",
    time: "14:00",
    venue: "Main Seminar Hall",
    highlights: ["Multi-round quiz format", "Question & round tracking", "Live score leaderboard", "Buzzer finals"],
  },
  {
    slug: "reality-glitch",
    title: "REALITY GLITCH",
    category: "Creative Media",
    tagline: "Bend Time & Frame the Doomsday Narrative",
    description:
      "Conceptualise, shoot, and edit compelling short-form reels capturing the energy and cinematic identity of Technologia 2.0.",
    registration_type: "both" as const,
    date: "2026-12-15",
    time: "16:30",
    venue: "Media Screening Room",
    highlights: ["Reel link or upload", "Submission deadline", "Creative judging criteria", "Showcase screening"],
  },
  {
    slug: "the-vision-project",
    title: "THE VISION PROJECT",
    category: "Innovation / Startup Pitch",
    tagline: "Architect Tomorrow. Pitch Like a Founder.",
    description:
      "Pitch scalable technology startups and innovative engineering solutions with problem statements, prototypes, and optional pitch decks.",
    registration_type: "team" as const,
    date: "2026-12-16",
    time: "10:00",
    venue: "Innovation Incubation Hall",
    highlights: ["Team registration (2–4)", "Problem & solution pitch", "Optional deck upload", "Judge panel evaluation"],
  },
  {
    slug: "lost-dimensions",
    title: "LOST DIMENSIONS",
    category: "Treasure Hunt",
    tagline: "Decode the Clues. Traverse Every Realm.",
    description:
      "A campus-wide treasure hunt packed with cryptographic riddles, sequential clues, and collaborative deduction across fest checkpoints.",
    registration_type: "team" as const,
    date: "2026-12-16",
    time: "13:30",
    venue: "Campus Assembly Point",
    highlights: ["Team registration (2–4)", "Round-wise clue tracking", "Checkpoint completion times", "Campus-wide race"],
  },
  {
    slug: "secret-wars",
    title: "SECRET WARS",
    category: "Mystery Challenge",
    tagline: "Classified Protocol. Zero Prior Intel.",
    description:
      "A high-stakes surprise competition where mission parameters, constraints, and objectives are disclosed strictly on the spot.",
    registration_type: "both" as const,
    date: "2026-12-16",
    time: "16:00",
    venue: "Classified Command Bunker",
    highlights: ["On-the-spot directives", "Surprise challenge rounds", "Adaptability evaluation", "Result management"],
  },
];
