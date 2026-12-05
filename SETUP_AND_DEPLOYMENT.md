# TECHNOLOGIA 2.0 — Setup, Migrations & Deployment Guide

## 1. Architecture Overview
- **Frontend & Server Layer:** Next.js 16 (App Router, Server Actions, Route Handlers), React 19, TypeScript, Tailwind CSS v4, Framer Motion v12, Recharts, SheetJS (`xlsx`), jsPDF + AutoTable, QRCode, HTML5-QRCode.
- **Database, Auth, Storage & RLS:** Supabase PostgreSQL, Supabase Auth, Supabase Storage, Supabase Row Level Security.
- **Portals:**
  - **Public Portal:** `/`, `/about`, `/events`, `/events/[slug]`, `/departments`, `/committee`, `/sponsors`, `/gallery`, `/schedule`, `/announcements`, `/results`, `/leaderboard`, `/verify-certificate`, `/contact`, `/login`, `/register`
  - **Student Portal:** `/dashboard`, `/dashboard/registrations`, `/dashboard/notifications`, `/dashboard/schedule`, `/dashboard/certificates`, `/dashboard/profile`
  - **Admin Portal:** `/admin`, `/admin/events`, `/admin/registrations`, `/admin/students`, `/admin/notifications`, `/admin/attendance`, `/admin/results`, `/admin/leaderboard`, `/admin/certificates`, `/admin/committee`, `/admin/sponsors`, `/admin/gallery`, `/admin/schedule`, `/admin/analytics`, `/admin/reports`, `/admin/tasks`, `/admin/helpdesk`, `/admin/roles`, `/admin/settings`

---

## 2. Environment Variables
Configure `.env.local` (for local development) and Vercel Environment Variables (for production):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_SITE_URL=https://your-production-domain.vercel.app

# Optional email delivery provider (Notification Centre email channel)
RESEND_API_KEY=re_xxxxxxxxx
RESEND_FROM_EMAIL=Technologia 2.0 <noreply@technologia.edu>
```

> **Security note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components or `NEXT_PUBLIC_*` variables. All authorization is enforced via Supabase RLS and server-side RBAC checks (`src/lib/rbac.ts`).

---

## 3. Database Migrations (Supabase)
Apply the migrations in `supabase/migrations/` in chronological order:
1. Existing base migrations (`20260704142831_initial_schema.sql` through `20260710000002_module456_expansion.sql`)
2. New additive platform migration: `supabase/migrations/20261206000000_technologia_2_doomsday_platform.sql`

You can apply via Supabase CLI:
```bash
supabase db push
```
Or paste `supabase/migrations/20261206000000_technologia_2_doomsday_platform.sql` into the **Supabase SQL Editor** and execute it once. It uses `IF NOT EXISTS` and `ON CONFLICT` clauses so existing records remain intact while seeding:
- Departments (`CS`, `IT`, `DS` marked `is_organising = true`, `is_trophy_eligible = false`)
- All 10 RBAC roles (`super_admin`, `chairperson`, `vcp`, `event_head`, `coordinator`, `core_advisory`, `logistics`, `pr_team`, `volunteer`, `student`) & permission mappings
- All 8 official Technologia 2.0 events (`quantum-keys`, `infinity-imagination`, `incursion-relay`, `the-spidey-sense`, `reality-glitch`, `the-vision-project`, `lost-dimensions`, `secret-wars`)
- Default certificate templates and FAQs

---

## 4. Bootstrapping the First Super Admin
1. Register a normal account at `/register` and verify email.
2. In Supabase SQL Editor, promote that user:
```sql
UPDATE public.profiles
SET role = 'super_admin', role_key = 'super_admin'
WHERE email = 'admin@college.edu';
```
3. Sign in at `/login` — you will be routed to `/admin`, where you can assign roles to Chairperson, VCP, Event Heads, Coordinators, PR Team, Logistics, Core Advisory, and Attendance Volunteers via `/admin/roles`.

---

## 5. Local Development & Verification
```bash
npm install
npm run lint
npm run build
npm run dev
```

---

## 6. Deployment (Vercel)
1. Connect the repository to Vercel and set the Root Directory to `ThemeBased` (if deploying from a monorepo) or repository root.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, and optional `RESEND_API_KEY`.
3. Add your Vercel domain to **Supabase Auth → URL Configuration → Redirect URLs** (`https://your-domain.vercel.app/auth/callback`).
4. Deploy!
