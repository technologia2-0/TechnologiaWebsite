import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const ROOT = process.cwd();

// 1. Verify all required routes exist in src/app
const requiredRoutes = [
  "src/app/page.tsx",
  "src/app/about/page.tsx",
  "src/app/events/page.tsx",
  "src/app/events/[slug]/page.tsx",
  "src/app/departments/page.tsx",
  "src/app/committee/page.tsx",
  "src/app/sponsors/page.tsx",
  "src/app/gallery/page.tsx",
  "src/app/schedule/page.tsx",
  "src/app/announcements/page.tsx",
  "src/app/results/page.tsx",
  "src/app/leaderboard/page.tsx",
  "src/app/verify-certificate/page.tsx",
  "src/app/contact/page.tsx",
  "src/app/login/page.tsx",
  "src/app/register/page.tsx",
  "src/app/dashboard/page.tsx",
  "src/app/dashboard/registrations/page.tsx",
  "src/app/dashboard/notifications/page.tsx",
  "src/app/dashboard/schedule/page.tsx",
  "src/app/dashboard/certificates/page.tsx",
  "src/app/dashboard/profile/page.tsx",
  "src/app/admin/page.tsx",
  "src/app/admin/events/page.tsx",
  "src/app/admin/registrations/page.tsx",
  "src/app/admin/students/page.tsx",
  "src/app/admin/notifications/page.tsx",
  "src/app/admin/attendance/page.tsx",
  "src/app/admin/results/page.tsx",
  "src/app/admin/leaderboard/page.tsx",
  "src/app/admin/certificates/page.tsx",
  "src/app/admin/committee/page.tsx",
  "src/app/admin/sponsors/page.tsx",
  "src/app/admin/gallery/page.tsx",
  "src/app/admin/schedule/page.tsx",
  "src/app/admin/analytics/page.tsx",
  "src/app/admin/reports/page.tsx",
  "src/app/admin/tasks/page.tsx",
  "src/app/admin/helpdesk/page.tsx",
  "src/app/admin/roles/page.tsx",
  "src/app/admin/settings/page.tsx",
  "src/app/sitemap.ts",
  "src/app/robots.ts",
  "src/proxy.ts",
];

for (const rel of requiredRoutes) {
  const full = path.join(ROOT, rel);
  assert.ok(fs.existsSync(full), `Missing required route file: ${rel}`);
}

console.log(`PASS: All ${requiredRoutes.length} required routes and SEO/proxy files exist.`);

// 2. Verify all 8 core events are defined in constants & migration
const constantsSrc = fs.readFileSync(path.join(ROOT, "src/lib/constants.ts"), "utf8");
const eightSlugs = [
  "quantum-keys",
  "infinity-imagination",
  "incursion-relay",
  "the-spidey-sense",
  "reality-glitch",
  "the-vision-project",
  "lost-dimensions",
  "secret-wars",
];

const migrationSrc = fs.readFileSync(
  path.join(ROOT, "supabase/migrations/20261206000000_technologia_2_doomsday_platform.sql"),
  "utf8"
);

for (const slug of eightSlugs) {
  assert.ok(constantsSrc.includes(slug), `Missing slug in constants.ts: ${slug}`);
  assert.ok(migrationSrc.includes(slug), `Missing slug in migration SQL: ${slug}`);
}
console.log("PASS: All 8 flagship events verified in constants and database migration.");

// 3. Verify PR constants and organising department exclusion in constants
assert.ok(constantsSrc.includes("first: 100") && constantsSrc.includes("second: 50") && constantsSrc.includes("third: 20"));
assert.ok(constantsSrc.includes('"CS", "IT", "DS"'));
console.log("PASS: PR distribution (100/50/20) and CS/IT/DS exclusion constants verified.");

// 4. Verify official logo, Doomsday hero/backdrop, and all 8 event WebP assets exist
const requiredAssets = [
  "public/images/technologia-logo.png",
  "public/images/doomsday-hero-character.webp",
  "public/images/doomsday-multiverse-bg.webp",
  ...eightSlugs.map((s) => `public/images/events/${s}.webp`),
];

for (const rel of requiredAssets) {
  assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing visual asset: ${rel}`);
}
console.log(`PASS: All ${requiredAssets.length} Doomsday visual assets & official logo verified.`);

// 5. Verify no legacy red palette hex codes remain in src/
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (p.endsWith(".ts") || p.endsWith(".tsx") || p.endsWith(".css")) out.push(p);
  }
  return out;
}

const forbiddenHex = ["#C62828", "#8B0000", "#090909"];
for (const file of walk(path.join(ROOT, "src"))) {
  const txt = fs.readFileSync(file, "utf8");
  for (const hex of forbiddenHex) {
    assert.ok(!txt.includes(hex), `Legacy red/dark hex ${hex} still found in ${file}`);
  }
}
console.log("PASS: Zero legacy red palette hex codes remain in src/.");

