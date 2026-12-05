-- ============================================================================
-- TECHNOLOGIA 2.0 (AVENGERS: DOOMSDAY EDITION) - COMPLETE IDEMPOTENT SCHEMA
-- Works on both a fresh Supabase database and an existing Technologia database.
-- Safe to re-run in the Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 0. ENUMS (Create safely if missing)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE public.user_role AS ENUM ('student', 'volunteer', 'coordinator', 'admin', 'super_admin');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'department_type') THEN
        CREATE TYPE public.department_type AS ENUM ('it', 'cs', 'ds', 'other');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'registration_status') THEN
        CREATE TYPE public.registration_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'position_type') THEN
        CREATE TYPE public.position_type AS ENUM ('first', 'second', 'third', 'participation');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'edition_status') THEN
        CREATE TYPE public.edition_status AS ENUM ('draft', 'active', 'archived');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'announcement_type') THEN
        CREATE TYPE public.announcement_type AS ENUM ('info', 'urgent', 'success', 'event');
    END IF;
END $$;

ALTER TYPE public.registration_status ADD VALUE IF NOT EXISTS 'cancelled';

-- 0B. BASE TABLES (Created if missing on a fresh Supabase project)
CREATE TABLE IF NOT EXISTS public.editions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    year INTEGER UNIQUE NOT NULL,
    name TEXT NOT NULL,
    theme_data JSONB DEFAULT '{}'::jsonb,
    status public.edition_status DEFAULT 'draft'::public.edition_status,
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.editions (year, name, status, start_date, end_date)
VALUES (2026, 'Technologia 2.0', 'active', '2026-12-14T09:00:00+05:30', '2026-12-16T18:00:00+05:30')
ON CONFLICT (year) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL DEFAULT 'Participant',
    roll_number TEXT UNIQUE,
    role public.user_role DEFAULT 'student'::public.user_role NOT NULL,
    department public.department_type DEFAULT 'other'::public.department_type NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.edition_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    edition_id UUID REFERENCES public.editions(id) ON DELETE CASCADE UNIQUE NOT NULL,
    current_day INTEGER DEFAULT 1,
    results_revealed BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.edition_settings (edition_id, current_day, results_revealed)
SELECT id, 1, false FROM public.editions WHERE year = 2026
ON CONFLICT (edition_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    edition_id UUID REFERENCES public.editions(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    event_type TEXT NOT NULL DEFAULT 'technical',
    is_team_event BOOLEAN DEFAULT FALSE,
    max_team_size INTEGER DEFAULT 1,
    registration_limit INTEGER,
    is_registration_open BOOLEAN DEFAULT TRUE,
    banner_url TEXT,
    rules TEXT,
    eligibility TEXT,
    venue TEXT,
    date DATE,
    time TEXT,
    registration_deadline TIMESTAMPTZ,
    coordinator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    faculty_coordinator TEXT,
    resources JSONB,
    result_status TEXT DEFAULT 'pending',
    publication_status TEXT DEFAULT 'published',
    event_logo_url TEXT,
    building TEXT,
    room_number TEXT,
    prize_details JSONB,
    certificate_eligibility TEXT DEFAULT 'participants_and_winners',
    faqs JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.teams (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.registrations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
    status public.registration_status DEFAULT 'pending'::public.registration_status,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, event_id)
);

CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    scanned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, event_id)
);

CREATE TABLE IF NOT EXISTS public.results (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    position public.position_type NOT NULL,
    points_awarded INTEGER NOT NULL DEFAULT 0,
    verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    is_locked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.certificates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
    certificate_type TEXT NOT NULL,
    qr_hash TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity TEXT NOT NULL,
    entity_id UUID,
    details JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    edition_id UUID REFERENCES public.editions(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    content TEXT,
    priority TEXT DEFAULT 'info',
    type public.announcement_type DEFAULT 'info'::public.announcement_type,
    target_audience TEXT DEFAULT 'all',
    target_role public.user_role,
    target_department public.department_type,
    expiry_date TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    is_pinned BOOLEAN DEFAULT FALSE,
    attachments JSONB,
    publication_status TEXT DEFAULT 'published',
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.committee_members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    designation TEXT NOT NULL,
    department TEXT NOT NULL,
    image_url TEXT,
    github_url TEXT,
    linkedin_url TEXT,
    instagram_url TEXT,
    year TEXT,
    email TEXT,
    phone TEXT,
    description TEXT,
    visibility TEXT DEFAULT 'published',
    priority INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gallery_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.gallery_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id UUID REFERENCES public.gallery_categories(id) ON DELETE SET NULL,
    url TEXT NOT NULL,
    type TEXT DEFAULT 'image',
    title TEXT,
    description TEXT,
    event_name TEXT,
    photographer TEXT,
    visibility TEXT DEFAULT 'published',
    tags TEXT[],
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.sponsors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    logo_url TEXT NOT NULL,
    website_url TEXT,
    description TEXT,
    category TEXT DEFAULT 'silver',
    priority INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.platform_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    contact_email TEXT DEFAULT 'technologia@college.edu',
    contact_phone TEXT DEFAULT '+91 98765 43210',
    address TEXT DEFAULT 'Main Engineering Campus • CS, IT & DS Blocks',
    facebook_url TEXT,
    instagram_url TEXT,
    twitter_url TEXT,
    linkedin_url TEXT,
    logo_url TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.platform_settings (contact_email, contact_phone, address)
SELECT 'technologia@college.edu', '+91 98765 43210', 'Main Engineering Campus • CS, IT & DS Blocks'
WHERE NOT EXISTS (SELECT 1 FROM public.platform_settings);

CREATE TABLE IF NOT EXISTS public.homepage_content (
    id INTEGER PRIMARY KEY DEFAULT 1,
    hero_title TEXT DEFAULT 'TECHNOLOGIA 2.0',
    hero_subtitle TEXT DEFAULT 'AVENGERS: DOOMSDAY EDITION',
    hero_description TEXT DEFAULT 'Join the ultimate technical festival organised by CS, IT, and DS departments.',
    countdown_date TIMESTAMPTZ DEFAULT '2026-12-14T09:00:00+05:30',
    about_title TEXT DEFAULT 'About Technologia 2.0',
    about_description TEXT DEFAULT 'Technologia 2.0 is the premier interdepartmental technical festival organised by Computer Science, Information Technology, and Data Science.',
    vision_text TEXT DEFAULT 'To foster a culture of technical excellence and innovation among students.',
    mission_text TEXT DEFAULT 'To provide a platform for students to showcase their skills, learn from peers, and compete fairly.',
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

INSERT INTO public.homepage_content (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.technologia_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    year INTEGER UNIQUE NOT NULL,
    theme TEXT,
    short_description TEXT,
    highlights JSONB,
    chief_guests JSONB,
    participants_count INTEGER DEFAULT 0,
    events_count INTEGER DEFAULT 0,
    winning_department TEXT,
    best_student TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Automatic PR points calculation trigger on results
CREATE OR REPLACE FUNCTION public.calculate_points()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.position = 'first' THEN
        NEW.points_awarded := 100;
    ELSIF NEW.position = 'second' THEN
        NEW.points_awarded := 50;
    ELSIF NEW.position = 'third' THEN
        NEW.points_awarded := 20;
    ELSIF NEW.position = 'participation' THEN
        NEW.points_awarded := 0;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_calculate_points ON public.results;
CREATE TRIGGER trg_calculate_points
BEFORE INSERT OR UPDATE ON public.results
FOR EACH ROW
EXECUTE FUNCTION public.calculate_points();

-- 1. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.departments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    short_name TEXT NOT NULL,
    description TEXT,
    is_organising BOOLEAN DEFAULT FALSE NOT NULL,
    is_trophy_eligible BOOLEAN DEFAULT TRUE NOT NULL,
    head_name TEXT,
    accent_color TEXT DEFAULT '#C62828',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.departments (code, name, short_name, description, is_organising, is_trophy_eligible, head_name)
VALUES
    ('CS', 'Computer Science', 'CS', 'Organising Department — Algorithms, Systems, AI & Competitive Programming.', TRUE, FALSE, 'Dept. of Computer Science'),
    ('IT', 'Information Technology', 'IT', 'Organising Department — Full-Stack Engineering, Cybersecurity & Cloud.', TRUE, FALSE, 'Dept. of Information Technology'),
    ('DS', 'Data Science', 'DS', 'Organising Department — Machine Learning, Analytics & Quantitative Intelligence.', TRUE, FALSE, 'Dept. of Data Science'),
    ('EXTC', 'Electronics & Telecommunication', 'EXTC', 'Eligible competitor for the Best Department Trophy.', FALSE, TRUE, NULL),
    ('MECH', 'Mechanical Engineering', 'MECH', 'Eligible competitor for the Best Department Trophy.', FALSE, TRUE, NULL),
    ('CIVIL', 'Civil Engineering', 'CIVIL', 'Eligible competitor for the Best Department Trophy.', FALSE, TRUE, NULL),
    ('OTHER', 'Other / External Departments', 'OTHER', 'Inter-college and allied departments competing in Technologia 2.0.', FALSE, TRUE, NULL)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    is_organising = EXCLUDED.is_organising,
    is_trophy_eligible = EXCLUDED.is_trophy_eligible;

-- 2. GRANULAR RBAC TABLES (roles, permissions, role_permissions)
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    label TEXT NOT NULL,
    description TEXT,
    hierarchy_level INTEGER NOT NULL DEFAULT 10,
    is_staff BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    module TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.role_permissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    role_key TEXT NOT NULL REFERENCES public.roles(key) ON DELETE CASCADE,
    permission_key TEXT NOT NULL REFERENCES public.permissions(key) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(role_key, permission_key)
);

INSERT INTO public.roles (key, label, description, hierarchy_level, is_staff) VALUES
    ('super_admin', 'Super Admin', 'Full system ownership, RBAC configuration, database/edition settings.', 100, TRUE),
    ('chairperson', 'Chairperson', 'Fest head with full operational, results, and approval control.', 90, TRUE),
    ('vcp', 'Vice Chairperson (VCP)', 'Deputy fest head overseeing operations, committee, and approvals.', 85, TRUE),
    ('event_head', 'Event Head', 'Leads event operations, registrations, schedules, and results entry.', 70, TRUE),
    ('coordinator', 'Event Coordinator', 'Manages assigned events, participants, schedules, and attendance.', 60, TRUE),
    ('core_advisory', 'Core Advisory', 'Senior advisory access across analytics, audit, and oversight.', 65, TRUE),
    ('logistics', 'Logistics Team', 'Manages venues, schedules, tasks, and attendance support.', 50, TRUE),
    ('pr_team', 'PR Team', 'Prepares announcements, notifications, sponsors, and leaderboard comms.', 50, TRUE),
    ('volunteer', 'Attendance Volunteer', 'Venue QR scanner and participant check-in support.', 30, TRUE),
    ('student', 'Student', 'Participant account for event registration, QR pass, and certificates.', 10, FALSE)
ON CONFLICT (key) DO UPDATE SET
    label = EXCLUDED.label,
    hierarchy_level = EXCLUDED.hierarchy_level,
    is_staff = EXCLUDED.is_staff;

INSERT INTO public.permissions (key, module, description) VALUES
    ('overview.view', 'overview', 'View admin overview dashboard'),
    ('events.view', 'events', 'View admin events module'),
    ('events.manage', 'events', 'Create, edit, archive events and custom fields'),
    ('registrations.view', 'registrations', 'View event registrations'),
    ('registrations.manage', 'registrations', 'Approve, reject, cancel registrations'),
    ('students.view', 'students', 'View student directory and profiles'),
    ('students.manage', 'students', 'Manage student account status'),
    ('notifications.create', 'notifications', 'Draft notifications and announcements'),
    ('notifications.publish', 'notifications', 'Send and broadcast notifications immediately'),
    ('attendance.scan', 'attendance', 'Scan QR codes and mark attendance'),
    ('attendance.override', 'attendance', 'Perform manual attendance corrections with audit logs'),
    ('results.edit', 'results', 'Enter and update event winners'),
    ('results.publish', 'results', 'Lock results and publish departmental leaderboard'),
    ('certificates.manage', 'certificates', 'Create templates and generate certificates'),
    ('committee.manage', 'committee', 'Manage organising committee members'),
    ('sponsors.manage', 'sponsors', 'Manage sponsors and visibility'),
    ('gallery.manage', 'gallery', 'Manage gallery albums and media'),
    ('schedule.manage', 'schedule', 'Manage fest schedules and trigger updates'),
    ('analytics.view', 'analytics', 'View interactive analytics dashboards'),
    ('reports.export', 'reports', 'Export Excel, CSV, and PDF reports'),
    ('tasks.manage', 'tasks', 'Create, assign, and update internal tasks'),
    ('helpdesk.manage', 'helpdesk', 'View and resolve participant helpdesk tickets'),
    ('roles.manage', 'roles', 'Assign staff roles and edit permissions'),
    ('settings.manage', 'settings', 'Manage platform settings and homepage CMS')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.role_permissions (role_key, permission_key)
SELECT 'super_admin', key FROM public.permissions
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_key, permission_key)
SELECT 'chairperson', key FROM public.permissions WHERE key <> 'roles.manage'
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_key, permission_key)
SELECT 'vcp', key FROM public.permissions WHERE key NOT IN ('roles.manage', 'settings.manage')
ON CONFLICT DO NOTHING;

INSERT INTO public.role_permissions (role_key, permission_key)
VALUES
    ('event_head', 'overview.view'), ('event_head', 'events.view'), ('event_head', 'events.manage'),
    ('event_head', 'registrations.view'), ('event_head', 'registrations.manage'),
    ('event_head', 'students.view'), ('event_head', 'attendance.scan'), ('event_head', 'attendance.override'),
    ('event_head', 'results.edit'), ('event_head', 'schedule.manage'), ('event_head', 'analytics.view'),
    ('event_head', 'tasks.manage'), ('event_head', 'helpdesk.manage'),
    ('coordinator', 'overview.view'), ('coordinator', 'events.view'), ('coordinator', 'events.manage'),
    ('coordinator', 'registrations.view'), ('coordinator', 'registrations.manage'),
    ('coordinator', 'attendance.scan'), ('coordinator', 'results.edit'), ('coordinator', 'schedule.manage'),
    ('coordinator', 'tasks.manage'), ('coordinator', 'helpdesk.manage'),
    ('core_advisory', 'overview.view'), ('core_advisory', 'events.view'), ('core_advisory', 'registrations.view'),
    ('core_advisory', 'students.view'), ('core_advisory', 'analytics.view'), ('core_advisory', 'reports.export'),
    ('logistics', 'overview.view'), ('logistics', 'schedule.manage'), ('logistics', 'attendance.scan'),
    ('logistics', 'tasks.manage'), ('logistics', 'registrations.view'),
    ('pr_team', 'overview.view'), ('pr_team', 'notifications.create'), ('pr_team', 'sponsors.manage'),
    ('pr_team', 'gallery.manage'), ('pr_team', 'committee.manage'), ('pr_team', 'tasks.manage'),
    ('volunteer', 'overview.view'), ('volunteer', 'attendance.scan'), ('volunteer', 'registrations.view')
ON CONFLICT DO NOTHING;

-- 3. EXPAND PROFILES TABLE
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS email TEXT,
    ADD COLUMN IF NOT EXISTS phone TEXT,
    ADD COLUMN IF NOT EXISTS college_name TEXT DEFAULT 'Technologia Host Institute',
    ADD COLUMN IF NOT EXISTS course TEXT,
    ADD COLUMN IF NOT EXISTS year_semester TEXT,
    ADD COLUMN IF NOT EXISTS student_identifier TEXT,
    ADD COLUMN IF NOT EXISTS department_code TEXT DEFAULT 'CS',
    ADD COLUMN IF NOT EXISTS role_key TEXT DEFAULT 'student' REFERENCES public.roles(key),
    ADD COLUMN IF NOT EXISTS avatar_url TEXT,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

UPDATE public.profiles
SET role_key = CASE role::text
    WHEN 'super_admin' THEN 'super_admin'
    WHEN 'admin' THEN 'chairperson'
    WHEN 'coordinator' THEN 'coordinator'
    WHEN 'volunteer' THEN 'volunteer'
    ELSE 'student'
END
WHERE role_key IS NULL OR role_key = 'student';

UPDATE public.profiles
SET department_code = UPPER(department::text)
WHERE department_code IS NULL;

-- RBAC Helper functions
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles p
        LEFT JOIN public.roles r ON r.key = p.role_key
        WHERE p.id = auth.uid()
          AND p.is_active = TRUE
          AND (
              p.role IN ('admin', 'super_admin', 'coordinator', 'volunteer')
              OR COALESCE(r.is_staff, FALSE) = TRUE
          )
    );
$$;

CREATE OR REPLACE FUNCTION public.has_permission(required_perm TEXT)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles p
        JOIN public.role_permissions rp ON rp.role_key = p.role_key
        WHERE p.id = auth.uid()
          AND p.is_active = TRUE
          AND rp.permission_key = required_perm
    ) OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role = 'super_admin'
    );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid()
          AND is_active = TRUE
          AND (
              role IN ('admin', 'super_admin')
              OR role_key IN ('super_admin', 'chairperson', 'vcp', 'event_head', 'core_advisory')
          )
    );
$$;

CREATE OR REPLACE FUNCTION public.has_role(allowed_roles public.user_role[])
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = ANY(allowed_roles)
  );
END;
$$;

-- Signup trigger to auto-create student profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    dept_raw TEXT;
    dept_enum public.department_type;
BEGIN
    dept_raw := LOWER(COALESCE(NEW.raw_user_meta_data->>'department', 'other'));
    dept_enum := CASE
        WHEN dept_raw IN ('cs', 'it', 'ds', 'other') THEN dept_raw::public.department_type
        ELSE 'other'::public.department_type
    END;

    INSERT INTO public.profiles (
        id, full_name, email, phone, college_name, course, year_semester,
        student_identifier, roll_number, department, department_code, role, role_key
    )
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.email,
        NEW.raw_user_meta_data->>'phone',
        COALESCE(NEW.raw_user_meta_data->>'college_name', 'Technologia Host Institute'),
        NEW.raw_user_meta_data->>'course',
        NEW.raw_user_meta_data->>'year_semester',
        NEW.raw_user_meta_data->>'student_identifier',
        NULLIF(NEW.raw_user_meta_data->>'roll_number', ''),
        dept_enum,
        UPPER(COALESCE(NEW.raw_user_meta_data->>'department', 'OTHER')),
        'student'::public.user_role,
        'student'
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 4. EVENT CATEGORIES & EVENTS EXPANSION
CREATE TABLE IF NOT EXISTS public.event_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT 'Sparkles',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.event_categories (slug, name, description, icon) VALUES
    ('typing-competition', 'Typing Competition', 'High-velocity accuracy and keyboard endurance challenges.', 'Keyboard'),
    ('ai-creativity', 'AI Creativity', 'Generative visual intelligence and prompt engineering.', 'Wand2'),
    ('fun-entertainment', 'Fun / Entertainment', 'High-energy interactive challenges and relay games.', 'Zap'),
    ('quiz-competition', 'Quiz Competition', 'Rapid-fire trivia, tech puzzles, and lateral thinking.', 'Brain'),
    ('creative-media', 'Creative Media', 'Digital storytelling, reels, and cinematic media.', 'Video'),
    ('innovation-startup-pitch', 'Innovation / Startup Pitch', 'Venture architecture, pitching, and technical disruption.', 'Rocket'),
    ('treasure-hunt', 'Treasure Hunt', 'Cryptic campus-wide riddles and multiverse clue chasing.', 'Compass'),
    ('mystery-challenge', 'Mystery Challenge', 'Classified on-the-spot missions revealed at zero hour.', 'ShieldAlert')
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE public.events
    ADD COLUMN IF NOT EXISTS slug TEXT,
    ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.event_categories(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS category TEXT,
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'registration_open',
    ADD COLUMN IF NOT EXISTS registration_type TEXT DEFAULT 'individual',
    ADD COLUMN IF NOT EXISTS min_team_size INTEGER DEFAULT 1,
    ADD COLUMN IF NOT EXISTS end_time TEXT,
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS tagline TEXT,
    ADD COLUMN IF NOT EXISTS event_config JSONB DEFAULT '{}'::jsonb;

UPDATE public.events
SET slug = LOWER(REGEXP_REPLACE(title, '[^a-zA-Z0-9]+', '-', 'g'))
WHERE slug IS NULL;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'events_slug_unique') THEN
        ALTER TABLE public.events ADD CONSTRAINT events_slug_unique UNIQUE (slug);
    END IF;
END $$;

-- 5. CUSTOM REGISTRATION FORM BUILDER FIELDS
CREATE TABLE IF NOT EXISTS public.event_registration_fields (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    field_key TEXT NOT NULL,
    label TEXT NOT NULL,
    field_type TEXT NOT NULL CHECK (field_type IN ('short_text', 'long_text', 'email', 'phone', 'dropdown', 'multiple_choice', 'file_upload', 'team_member')),
    placeholder TEXT,
    options JSONB DEFAULT '[]'::jsonb,
    is_required BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(event_id, field_key)
);

-- 6. TEAMS, TEAM MEMBERS, REGISTRATIONS, ANSWERS
ALTER TABLE public.teams
    ADD COLUMN IF NOT EXISTS team_code TEXT,
    ADD COLUMN IF NOT EXISTS leader_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS project_title TEXT,
    ADD COLUMN IF NOT EXISTS problem_statement TEXT,
    ADD COLUMN IF NOT EXISTS proposed_solution TEXT,
    ADD COLUMN IF NOT EXISTS presentation_url TEXT,
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'teams_team_code_unique') THEN
        ALTER TABLE public.teams ADD CONSTRAINT teams_team_code_unique UNIQUE (team_code);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    member_name TEXT NOT NULL,
    member_email TEXT,
    member_phone TEXT,
    department TEXT,
    roll_number TEXT,
    role_in_team TEXT DEFAULT 'member',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.registrations
    ADD COLUMN IF NOT EXISTS registration_code TEXT,
    ADD COLUMN IF NOT EXISTS registration_type TEXT DEFAULT 'individual',
    ADD COLUMN IF NOT EXISTS qr_token TEXT,
    ADD COLUMN IF NOT EXISTS checked_in BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
    ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS submission_url TEXT,
    ADD COLUMN IF NOT EXISTS submission_notes TEXT,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

UPDATE public.registrations
SET
    registration_code = COALESCE(registration_code, 'TECH26-' || UPPER(SUBSTRING(id::text, 1, 8))),
    qr_token = COALESCE(qr_token, replace(gen_random_uuid()::text, '-', ''))
WHERE registration_code IS NULL OR qr_token IS NULL;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'registrations_code_unique') THEN
        ALTER TABLE public.registrations ADD CONSTRAINT registrations_code_unique UNIQUE (registration_code);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'registrations_qr_unique') THEN
        ALTER TABLE public.registrations ADD CONSTRAINT registrations_qr_unique UNIQUE (qr_token);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.registration_answers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    field_id UUID REFERENCES public.event_registration_fields(id) ON DELETE SET NULL,
    field_key TEXT NOT NULL,
    field_label TEXT,
    answer_text TEXT,
    answer_json JSONB,
    file_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ATTENDANCE EXPANSION
ALTER TABLE public.attendance
    ADD COLUMN IF NOT EXISTS registration_id UUID REFERENCES public.registrations(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'present',
    ADD COLUMN IF NOT EXISTS is_manual_override BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS override_reason TEXT,
    ADD COLUMN IF NOT EXISTS check_in_method TEXT DEFAULT 'qr_scan',
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- 8. NOTIFICATIONS & RECIPIENTS EXPANSION
ALTER TABLE public.notifications
    ADD COLUMN IF NOT EXISTS sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS audience_type TEXT DEFAULT 'all',
    ADD COLUMN IF NOT EXISTS audience_filter JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS channel TEXT DEFAULT 'in_app',
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'sent',
    ADD COLUMN IF NOT EXISTS scheduled_for TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS total_recipients INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS delivered_count INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS failed_count INTEGER DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.notification_recipients (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    notification_id UUID NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    channel TEXT DEFAULT 'in_app',
    delivery_status TEXT DEFAULT 'delivered' CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed')),
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    delivered_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(notification_id, user_id, channel)
);

-- 9. SCHEDULES TABLE
CREATE TABLE IF NOT EXISTS public.schedules (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    day_number INTEGER DEFAULT 1,
    schedule_date DATE NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT,
    venue TEXT NOT NULL,
    coordinator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    coordinator_name TEXT,
    status TEXT DEFAULT 'scheduled',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. GALLERY ALBUMS
CREATE TABLE IF NOT EXISTS public.gallery_albums (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    cover_image_url TEXT,
    event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
    is_published BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.gallery_items
    ADD COLUMN IF NOT EXISTS album_id UUID REFERENCES public.gallery_albums(id) ON DELETE SET NULL;

-- 11. RESULTS & PR POINTS
ALTER TABLE public.results
    ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS score_metric TEXT,
    ADD COLUMN IF NOT EXISTS remarks TEXT;

CREATE TABLE IF NOT EXISTS public.pr_points (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    result_id UUID REFERENCES public.results(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    department_code TEXT NOT NULL,
    points INTEGER NOT NULL,
    reason TEXT,
    is_department_eligible BOOLEAN DEFAULT TRUE,
    awarded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. CERTIFICATES & TEMPLATES & VERIFICATION HISTORY
CREATE TABLE IF NOT EXISTS public.certificate_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    certificate_type TEXT NOT NULL CHECK (certificate_type IN ('participation', 'winner', 'special_recognition', 'coordinator')),
    background_url TEXT,
    accent_color TEXT DEFAULT '#C62828',
    title_text TEXT DEFAULT 'CERTIFICATE OF ACHIEVEMENT',
    subtitle_text TEXT DEFAULT 'TECHNOLOGIA 2.0 — AVENGERS: DOOMSDAY EDITION',
    body_template TEXT DEFAULT 'This is proudly presented to {{student_name}} from the Department of {{department}} for {{achievement_text}} in {{event_name}} held during Technologia 2.0 (14–16 December 2026).',
    signature_left_name TEXT DEFAULT 'Fest Chairperson',
    signature_left_title TEXT DEFAULT 'Organising Committee',
    signature_right_name TEXT DEFAULT 'Faculty Convener',
    signature_right_title TEXT DEFAULT 'CS • IT • DS Departments',
    dynamic_fields JSONB DEFAULT '["student_name","department","event_name","position","date","certificate_code"]'::jsonb,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.certificates
    ADD COLUMN IF NOT EXISTS certificate_code TEXT,
    ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES public.certificate_templates(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS registration_id UUID REFERENCES public.registrations(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS recipient_name TEXT,
    ADD COLUMN IF NOT EXISTS recipient_department TEXT,
    ADD COLUMN IF NOT EXISTS position_label TEXT,
    ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS download_count INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS verified_count INTEGER DEFAULT 0,
    ADD COLUMN IF NOT EXISTS issued_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

UPDATE public.certificates
SET certificate_code = COALESCE(certificate_code, 'CERT-T2-' || UPPER(SUBSTRING(id::text, 1, 8)))
WHERE certificate_code IS NULL;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'certificates_code_unique') THEN
        ALTER TABLE public.certificates ADD CONSTRAINT certificates_code_unique UNIQUE (certificate_code);
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.certificate_verifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    certificate_id UUID NOT NULL REFERENCES public.certificates(id) ON DELETE CASCADE,
    verified_at TIMESTAMPTZ DEFAULT NOW(),
    verifier_ip_hash TEXT
);

-- 13. COMMITTEE & SPONSORS EXPANSION
ALTER TABLE public.committee_members
    ADD COLUMN IF NOT EXISTS year TEXT,
    ADD COLUMN IF NOT EXISTS email TEXT,
    ADD COLUMN IF NOT EXISTS phone TEXT,
    ADD COLUMN IF NOT EXISTS instagram_url TEXT,
    ADD COLUMN IF NOT EXISTS description TEXT,
    ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'published',
    ADD COLUMN IF NOT EXISTS team_group TEXT DEFAULT 'Core Committee',
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

ALTER TABLE public.gallery_items
    ADD COLUMN IF NOT EXISTS title TEXT,
    ADD COLUMN IF NOT EXISTS description TEXT,
    ADD COLUMN IF NOT EXISTS event_name TEXT,
    ADD COLUMN IF NOT EXISTS photographer TEXT,
    ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'published';

ALTER TABLE public.sponsors
    ADD COLUMN IF NOT EXISTS contact_name TEXT,
    ADD COLUMN IF NOT EXISTS contact_email TEXT,
    ADD COLUMN IF NOT EXISTS contact_phone TEXT,
    ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active',
    ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT TRUE;

-- 14. TASKS, HELPDESK & FAQS
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    assigned_to_name TEXT,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
    priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status TEXT DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'review', 'completed')),
    due_date TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    comments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.helpdesk_tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_code TEXT UNIQUE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    requester_name TEXT NOT NULL,
    requester_email TEXT NOT NULL,
    department TEXT,
    event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
    subject TEXT NOT NULL,
    category TEXT DEFAULT 'general',
    description TEXT NOT NULL,
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    internal_notes JSONB DEFAULT '[]'::jsonb,
    resolution_response TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.faqs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT DEFAULT 'general',
    sort_order INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. EXPAND HOMEPAGE & PLATFORM SETTINGS FOR DOOMSDAY 2026
ALTER TABLE public.homepage_content
    ADD COLUMN IF NOT EXISTS fest_name TEXT DEFAULT 'TECHNOLOGIA 2.0',
    ADD COLUMN IF NOT EXISTS fest_theme TEXT DEFAULT 'Avengers: Doomsday',
    ADD COLUMN IF NOT EXISTS fest_dates_label TEXT DEFAULT '14–16 December 2026',
    ADD COLUMN IF NOT EXISTS venue_name TEXT DEFAULT 'Main Engineering Campus • CS, IT & DS Blocks',
    ADD COLUMN IF NOT EXISTS hero_badge TEXT DEFAULT 'CS × IT × DS PRESENT',
    ADD COLUMN IF NOT EXISTS hero_banner_url TEXT;

UPDATE public.homepage_content
SET
    fest_name = 'TECHNOLOGIA 2.0',
    fest_theme = 'Avengers: Doomsday',
    hero_title = 'TECHNOLOGIA 2.0',
    hero_subtitle = 'AVENGERS: DOOMSDAY — WHEN WORLDS COLLIDE, ONLY PRECISION SURVIVES',
    hero_description = 'The flagship interdepartmental technical festival organised by Computer Science, Information Technology, and Data Science. Eight high-stakes arenas across three days of relentless innovation.',
    countdown_date = '2026-12-14T09:00:00+05:30',
    fest_dates_label = '14–16 December 2026',
    venue_name = 'Main Campus Auditorium & Tech Labs'
WHERE id = 1;

ALTER TABLE public.platform_settings
    ADD COLUMN IF NOT EXISTS fest_name TEXT DEFAULT 'Technologia 2.0',
    ADD COLUMN IF NOT EXISTS fest_theme TEXT DEFAULT 'Avengers: Doomsday',
    ADD COLUMN IF NOT EXISTS leaderboard_published BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS current_fest_day INTEGER DEFAULT 1,
    ADD COLUMN IF NOT EXISTS registration_global_open BOOLEAN DEFAULT TRUE;

-- 16. STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public) VALUES
    ('gallery', 'gallery', true),
    ('sponsors', 'sponsors', true),
    ('committee', 'committee', true),
    ('events', 'events', true),
    ('certificates', 'certificates', true),
    ('submissions', 'submissions', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read Access Technologia" ON storage.objects;
CREATE POLICY "Public Read Access Technologia" ON storage.objects
FOR SELECT USING (bucket_id IN ('gallery', 'sponsors', 'committee', 'events', 'certificates', 'submissions'));

DROP POLICY IF EXISTS "Authenticated Upload Technologia" ON storage.objects;
CREATE POLICY "Authenticated Upload Technologia" ON storage.objects
FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 17. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_events_slug ON public.events(slug);
CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);
CREATE INDEX IF NOT EXISTS idx_registrations_event ON public.registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_user ON public.registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON public.registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_created ON public.registrations(created_at);
CREATE INDEX IF NOT EXISTS idx_attendance_event ON public.attendance(event_id);
CREATE INDEX IF NOT EXISTS idx_notification_recipients_user ON public.notification_recipients(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_certificates_code ON public.certificates(certificate_code);
CREATE INDEX IF NOT EXISTS idx_results_event ON public.results(event_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- 18. ENABLE RLS ON ALL TABLES
ALTER TABLE public.editions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.edition_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologia_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registration_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pr_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.helpdesk_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

-- 19. IDEMPOTENT RLS POLICIES
DROP POLICY IF EXISTS "Public read editions" ON public.editions;
CREATE POLICY "Public read editions" ON public.editions FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage editions" ON public.editions;
CREATE POLICY "Admins manage editions" ON public.editions FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public read edition_settings" ON public.edition_settings;
CREATE POLICY "Public read edition_settings" ON public.edition_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage edition_settings" ON public.edition_settings;
CREATE POLICY "Admins manage edition_settings" ON public.edition_settings FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Users view own profile" ON public.profiles;
CREATE POLICY "Users view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users insert own profile" ON public.profiles;
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
DROP POLICY IF EXISTS "Staff view all profiles" ON public.profiles;
CREATE POLICY "Staff view all profiles" ON public.profiles FOR SELECT USING (public.is_staff());
DROP POLICY IF EXISTS "Admins manage profiles" ON public.profiles;
CREATE POLICY "Admins manage profiles" ON public.profiles FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public read events" ON public.events;
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (true);
DROP POLICY IF EXISTS "Staff manage events" ON public.events;
CREATE POLICY "Staff manage events" ON public.events FOR ALL USING (public.has_permission('events.manage'));

DROP POLICY IF EXISTS "Public read teams" ON public.teams;
CREATE POLICY "Public read teams" ON public.teams FOR SELECT USING (true);
DROP POLICY IF EXISTS "Authenticated create teams" ON public.teams;
CREATE POLICY "Authenticated create teams" ON public.teams FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "Staff manage teams" ON public.teams;
CREATE POLICY "Staff manage teams" ON public.teams FOR ALL USING (public.is_staff());

DROP POLICY IF EXISTS "Users view own registrations" ON public.registrations;
CREATE POLICY "Users view own registrations" ON public.registrations FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users create own registrations" ON public.registrations;
CREATE POLICY "Users create own registrations" ON public.registrations FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users update own registrations" ON public.registrations;
CREATE POLICY "Users update own registrations" ON public.registrations FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Staff manage registrations" ON public.registrations;
CREATE POLICY "Staff manage registrations" ON public.registrations FOR ALL USING (public.is_staff());

DROP POLICY IF EXISTS "Users view own attendance" ON public.attendance;
CREATE POLICY "Users view own attendance" ON public.attendance FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Staff manage attendance" ON public.attendance;
CREATE POLICY "Staff manage attendance" ON public.attendance FOR ALL USING (public.has_permission('attendance.scan'));

DROP POLICY IF EXISTS "Public read locked results" ON public.results;
CREATE POLICY "Public read locked results" ON public.results FOR SELECT USING (is_locked = true);
DROP POLICY IF EXISTS "Users view own results" ON public.results;
CREATE POLICY "Users view own results" ON public.results FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Staff manage results" ON public.results;
CREATE POLICY "Staff manage results" ON public.results FOR ALL USING (public.has_permission('results.edit'));

DROP POLICY IF EXISTS "Public verify certificates" ON public.certificates;
CREATE POLICY "Public verify certificates" ON public.certificates FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public track certificate downloads" ON public.certificates;
CREATE POLICY "Public track certificate downloads" ON public.certificates FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Staff manage certificates" ON public.certificates;
CREATE POLICY "Staff manage certificates" ON public.certificates FOR ALL USING (public.has_permission('certificates.manage'));

DROP POLICY IF EXISTS "Public read announcements" ON public.announcements;
CREATE POLICY "Public read announcements" ON public.announcements FOR SELECT USING (true);
DROP POLICY IF EXISTS "Staff manage announcements" ON public.announcements;
CREATE POLICY "Staff manage announcements" ON public.announcements FOR ALL USING (public.is_staff());

DROP POLICY IF EXISTS "Public read committee" ON public.committee_members;
CREATE POLICY "Public read committee" ON public.committee_members FOR SELECT USING (true);
DROP POLICY IF EXISTS "Staff manage committee" ON public.committee_members;
CREATE POLICY "Staff manage committee" ON public.committee_members FOR ALL USING (public.has_permission('committee.manage'));

DROP POLICY IF EXISTS "Public read gallery categories" ON public.gallery_categories;
CREATE POLICY "Public read gallery categories" ON public.gallery_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read gallery items" ON public.gallery_items;
CREATE POLICY "Public read gallery items" ON public.gallery_items FOR SELECT USING (true);
DROP POLICY IF EXISTS "Staff manage gallery items" ON public.gallery_items;
CREATE POLICY "Staff manage gallery items" ON public.gallery_items FOR ALL USING (public.has_permission('gallery.manage'));

DROP POLICY IF EXISTS "Public read sponsors" ON public.sponsors;
CREATE POLICY "Public read sponsors" ON public.sponsors FOR SELECT USING (true);
DROP POLICY IF EXISTS "Staff manage sponsors" ON public.sponsors;
CREATE POLICY "Staff manage sponsors" ON public.sponsors FOR ALL USING (public.has_permission('sponsors.manage'));

DROP POLICY IF EXISTS "Users read own notifications" ON public.notifications;
CREATE POLICY "Users read own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL OR public.is_staff());
DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Staff manage notifications" ON public.notifications;
CREATE POLICY "Staff manage notifications" ON public.notifications FOR ALL USING (public.is_staff() OR auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Public read platform settings" ON public.platform_settings;
CREATE POLICY "Public read platform settings" ON public.platform_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage platform settings" ON public.platform_settings;
CREATE POLICY "Admins manage platform settings" ON public.platform_settings FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public read homepage_content" ON public.homepage_content;
CREATE POLICY "Public read homepage_content" ON public.homepage_content FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage homepage_content" ON public.homepage_content;
CREATE POLICY "Admins manage homepage_content" ON public.homepage_content FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public read technologia_history" ON public.technologia_history;
CREATE POLICY "Public read technologia_history" ON public.technologia_history FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage technologia_history" ON public.technologia_history;
CREATE POLICY "Admins manage technologia_history" ON public.technologia_history FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Public read departments" ON public.departments;
CREATE POLICY "Public read departments" ON public.departments FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read event_categories" ON public.event_categories;
CREATE POLICY "Public read event_categories" ON public.event_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read event_registration_fields" ON public.event_registration_fields;
CREATE POLICY "Public read event_registration_fields" ON public.event_registration_fields FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read schedules" ON public.schedules;
CREATE POLICY "Public read schedules" ON public.schedules FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read gallery_albums" ON public.gallery_albums;
CREATE POLICY "Public read gallery_albums" ON public.gallery_albums FOR SELECT USING (is_published = true OR public.is_staff());
DROP POLICY IF EXISTS "Public read faqs" ON public.faqs;
CREATE POLICY "Public read faqs" ON public.faqs FOR SELECT USING (is_published = true OR public.is_staff());
DROP POLICY IF EXISTS "Public read certificate_templates" ON public.certificate_templates;
CREATE POLICY "Public read certificate_templates" ON public.certificate_templates FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public insert certificate_verifications" ON public.certificate_verifications;
CREATE POLICY "Public insert certificate_verifications" ON public.certificate_verifications FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public read pr_points" ON public.pr_points;
CREATE POLICY "Public read pr_points" ON public.pr_points FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read roles" ON public.roles;
CREATE POLICY "Public read roles" ON public.roles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read permissions" ON public.permissions;
CREATE POLICY "Public read permissions" ON public.permissions FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public read role_permissions" ON public.role_permissions;
CREATE POLICY "Public read role_permissions" ON public.role_permissions FOR SELECT USING (true);

DROP POLICY IF EXISTS "View team_members" ON public.team_members;
CREATE POLICY "View team_members" ON public.team_members FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users insert team_members" ON public.team_members;
CREATE POLICY "Users insert team_members" ON public.team_members FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
DROP POLICY IF EXISTS "Staff manage team_members" ON public.team_members;
CREATE POLICY "Staff manage team_members" ON public.team_members FOR ALL USING (public.is_staff());

DROP POLICY IF EXISTS "Users view own registration_answers" ON public.registration_answers;
CREATE POLICY "Users view own registration_answers" ON public.registration_answers FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.registrations r WHERE r.id = registration_id AND r.user_id = auth.uid())
    OR public.is_staff()
);
DROP POLICY IF EXISTS "Users insert own registration_answers" ON public.registration_answers;
CREATE POLICY "Users insert own registration_answers" ON public.registration_answers FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.registrations r WHERE r.id = registration_id AND r.user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users view own notification_recipients" ON public.notification_recipients;
CREATE POLICY "Users view own notification_recipients" ON public.notification_recipients FOR SELECT USING (auth.uid() = user_id OR public.is_staff());
DROP POLICY IF EXISTS "Users mark own notification read" ON public.notification_recipients;
CREATE POLICY "Users mark own notification read" ON public.notification_recipients FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users insert own notification receipt" ON public.notification_recipients;
CREATE POLICY "Users insert own notification receipt" ON public.notification_recipients FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_staff());
DROP POLICY IF EXISTS "Staff manage notification_recipients" ON public.notification_recipients;
CREATE POLICY "Staff manage notification_recipients" ON public.notification_recipients FOR ALL USING (public.is_staff());

DROP POLICY IF EXISTS "Staff manage tasks" ON public.tasks;
CREATE POLICY "Staff manage tasks" ON public.tasks FOR ALL USING (public.is_staff());

DROP POLICY IF EXISTS "Users view own helpdesk_tickets" ON public.helpdesk_tickets;
CREATE POLICY "Users view own helpdesk_tickets" ON public.helpdesk_tickets FOR SELECT USING (auth.uid() = user_id OR public.is_staff());
DROP POLICY IF EXISTS "Anyone can create helpdesk_tickets" ON public.helpdesk_tickets;
CREATE POLICY "Anyone can create helpdesk_tickets" ON public.helpdesk_tickets FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Staff manage helpdesk_tickets" ON public.helpdesk_tickets;
CREATE POLICY "Staff manage helpdesk_tickets" ON public.helpdesk_tickets FOR UPDATE USING (public.is_staff());

DROP POLICY IF EXISTS "Staff manage event_registration_fields" ON public.event_registration_fields;
CREATE POLICY "Staff manage event_registration_fields" ON public.event_registration_fields FOR ALL USING (public.has_permission('events.manage'));
DROP POLICY IF EXISTS "Staff manage schedules" ON public.schedules;
CREATE POLICY "Staff manage schedules" ON public.schedules FOR ALL USING (public.has_permission('schedule.manage'));
DROP POLICY IF EXISTS "Staff manage gallery_albums" ON public.gallery_albums;
CREATE POLICY "Staff manage gallery_albums" ON public.gallery_albums FOR ALL USING (public.has_permission('gallery.manage'));
DROP POLICY IF EXISTS "Staff manage certificate_templates" ON public.certificate_templates;
CREATE POLICY "Staff manage certificate_templates" ON public.certificate_templates FOR ALL USING (public.has_permission('certificates.manage'));
DROP POLICY IF EXISTS "Staff manage pr_points" ON public.pr_points;
CREATE POLICY "Staff manage pr_points" ON public.pr_points FOR ALL USING (public.has_permission('results.edit'));
DROP POLICY IF EXISTS "Staff manage roles" ON public.role_permissions;
CREATE POLICY "Staff manage roles" ON public.role_permissions FOR ALL USING (public.has_permission('roles.manage'));
DROP POLICY IF EXISTS "Staff manage faqs" ON public.faqs;
CREATE POLICY "Staff manage faqs" ON public.faqs FOR ALL USING (public.is_staff());
DROP POLICY IF EXISTS "Staff read audit_logs" ON public.audit_logs;
CREATE POLICY "Staff read audit_logs" ON public.audit_logs FOR SELECT USING (public.is_staff());
DROP POLICY IF EXISTS "Authenticated insert audit_logs" ON public.audit_logs;
CREATE POLICY "Authenticated insert audit_logs" ON public.audit_logs FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 20. SEED DEFAULT CERTIFICATE TEMPLATES & THE 8 CORE EVENTS (IDEMPOTENT)
INSERT INTO public.certificate_templates (name, certificate_type, is_default, title_text, subtitle_text)
SELECT v.name, v.certificate_type, v.is_default, v.title_text, v.subtitle_text
FROM (VALUES
    ('Doomsday Participation Credential', 'participation', TRUE, 'CERTIFICATE OF PARTICIPATION', 'TECHNOLOGIA 2.0 • AVENGERS: DOOMSDAY'),
    ('Doomsday Victor Citation', 'winner', TRUE, 'CERTIFICATE OF EXCELLENCE', 'TECHNOLOGIA 2.0 • AVENGERS: DOOMSDAY'),
    ('Doomsday Special Recognition', 'special_recognition', TRUE, 'SPECIAL RECOGNITION AWARD', 'TECHNOLOGIA 2.0 • AVENGERS: DOOMSDAY')
) AS v(name, certificate_type, is_default, title_text, subtitle_text)
WHERE NOT EXISTS (SELECT 1 FROM public.certificate_templates LIMIT 1);

DO $$
DECLARE
    active_edition_id UUID;
BEGIN
    SELECT id INTO active_edition_id FROM public.editions WHERE status = 'active' ORDER BY year DESC LIMIT 1;
    IF active_edition_id IS NULL THEN
        INSERT INTO public.editions (year, name, status, start_date, end_date)
        VALUES (2026, 'Technologia 2.0', 'active', '2026-12-14T09:00:00+05:30', '2026-12-16T18:00:00+05:30')
        RETURNING id INTO active_edition_id;
    END IF;

    INSERT INTO public.events (
        edition_id, slug, title, tagline, description, event_type, category,
        status, registration_type, is_team_event, min_team_size, max_team_size,
        registration_limit, is_registration_open, is_featured,
        date, time, end_time, venue, building, room_number,
        rules, eligibility, publication_status, certificate_eligibility, prize_details
    )
    VALUES
    (
        active_edition_id, 'quantum-keys', 'QUANTUM KEYS',
        'Velocity Meets Precision Under Multiversal Pressure',
        'A competitive high-speed typing showdown evaluating raw words-per-minute (WPM), keystroke accuracy, and error discipline across timed technical passages.',
        'technical', 'Typing Competition', 'registration_open', 'individual', FALSE, 1, 1,
        120, TRUE, TRUE, '2026-12-14', '10:30', '12:30', 'CS Lab Complex 1', 'Academic Block A', 'Lab 201',
        E'1. Individual participation only.\n2. Standard QWERTY keyboards provided; no custom macros allowed.\n3. Rankings decided by Net WPM followed by Accuracy %.',
        'Open to all undergraduate & postgraduate students across departments.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    ),
    (
        active_edition_id, 'infinity-imagination', 'INFINITY IMAGINATION',
        'Prompt Engineering & Generative Visual Mastery',
        'Craft awe-inspiring posters and visual universes using AI prompts. Demonstrate artistic direction, prompt craft, and thematic fidelity to Avengers: Doomsday.',
        'technical', 'AI Creativity', 'registration_open', 'both', TRUE, 1, 2,
        80, TRUE, TRUE, '2026-12-14', '13:30', '16:00', 'Data Science Studio', 'Academic Block B', 'DS-302',
        E'1. Individual or team of up to 2 participants.\n2. Original prompt engineering logs must be submitted alongside final artwork.\n3. Plagiarised or pre-generated stock assets lead to disqualification.',
        'Open to all students with valid college ID.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    ),
    (
        active_edition_id, 'incursion-relay', 'INCURSION RELAY',
        'Beat the Clock Before the Multiverse Collapses',
        'A high-energy pass-the-parcel and rapid challenge arena where participants execute technical micro-tasks, riddles, and physical challenges the instant the signal halts.',
        'cultural', 'Fun / Entertainment', 'registration_open', 'both', TRUE, 1, 4,
        100, TRUE, TRUE, '2026-12-15', '11:00', '13:30', 'Central Quad Arena', 'Main Courtyard', 'Stage Alpha',
        E'1. Elimination rounds triggered whenever music stops.\n2. Tasks must be completed within 30 seconds.\n3. Coordinator rulings on round completion are final.',
        'Open to all college students.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    ),
    (
        active_edition_id, 'the-spidey-sense', 'THE SPIDEY SENSE',
        'Sharp Instincts Across Tech, Trivia & Brainrot',
        'A multi-round quiz competition testing general knowledge, emerging technology, logical puzzles, pop culture, and rapid-fire brainrot intuition.',
        'technical', 'Quiz Competition', 'registration_open', 'both', TRUE, 1, 2,
        120, TRUE, TRUE, '2026-12-15', '14:00', '16:30', 'Main Seminar Hall', 'Academic Block A', 'Auditorium 1',
        E'1. Preliminary written/digital round followed by buzzer finals.\n2. Zero tolerance for mobile phones or external assistance.\n3. Tie-breakers resolved via sudden-death rapid fire.',
        'Open to all college students.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    ),
    (
        active_edition_id, 'reality-glitch', 'REALITY GLITCH',
        'Bend Time & Frame the Doomsday Narrative',
        'Conceptualise, shoot, and edit high-impact short reels capturing the spirit, energy, and cinematic multiverse of Technologia 2.0.',
        'creative', 'Creative Media', 'registration_open', 'both', TRUE, 1, 3,
        60, TRUE, TRUE, '2026-12-15', '16:30', '18:00', 'Media Screening Room', 'Academic Block C', 'AV-104',
        E'1. Reel duration: 30 to 60 seconds in 9:16 vertical format.\n2. Must feature original footage shot around Technologia 2.0.\n3. Submit link or MP4 file before the deadline.',
        'Open to creators and editors from all departments.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    ),
    (
        active_edition_id, 'the-vision-project', 'THE VISION PROJECT',
        'Architect Tomorrow. Pitch Like a Founder.',
        'Present disruptive technology prototypes and scalable startup ventures before an expert panel of faculty, industry mentors, and venture evaluators.',
        'technical', 'Innovation / Startup Pitch', 'registration_open', 'team', TRUE, 2, 4,
        50, TRUE, TRUE, '2026-12-16', '10:00', '13:30', 'Innovation Incubation Hall', 'Academic Block B', 'Seminar 401',
        E'1. Teams of 2 to 4 members.\n2. 7-minute pitch + 3-minute Q&A with judges.\n3. Problem statement, proposed solution, and optional deck required.',
        'Teams across CS, IT, DS & allied departments.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    ),
    (
        active_edition_id, 'lost-dimensions', 'LOST DIMENSIONS',
        'Decode the Clues. Traverse Every Realm.',
        'A campus-wide cryptographic treasure hunt uniting riddles, QR checkpoints, logical deduction, and relentless teamwork under the Doomsday clock.',
        'adventure', 'Treasure Hunt', 'registration_open', 'team', TRUE, 2, 4,
        75, TRUE, TRUE, '2026-12-16', '13:30', '16:00', 'Campus Assembly Point', 'Main Campus', 'Gate Plaza',
        E'1. Teams of 2 to 4 members must remain together at all checkpoints.\n2. Tampering with physical clues results in immediate disqualification.\n3. Fastest team completing all rounds wins.',
        'Open to all student teams.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    ),
    (
        active_edition_id, 'secret-wars', 'SECRET WARS',
        'Classified Protocol. Zero Prior Intel.',
        'A mystery challenge where parameters, constraints, and mission directives are unveiled only when the countdown hits zero. Adaptability is everything.',
        'mystery', 'Mystery Challenge', 'registration_open', 'both', TRUE, 1, 2,
        90, TRUE, TRUE, '2026-12-16', '16:00', '18:00', 'Classified Command Bunker', 'Academic Block A', 'Hall 105',
        E'1. Mission brief distributed strictly on the spot.\n2. All rules announced at event start.\n3. No external leaks between batches.',
        'Open to fearless problem solvers across all departments.', 'published', 'participants_and_winners',
        '{"first": "Trophy + 100 PR Points", "second": "Medal + 50 PR Points", "third": "Medal + 20 PR Points"}'::jsonb
    )
    ON CONFLICT (slug) DO UPDATE SET
        title = EXCLUDED.title,
        tagline = EXCLUDED.tagline,
        description = EXCLUDED.description,
        category = EXCLUDED.category,
        is_featured = TRUE;
END $$;

INSERT INTO public.faqs (question, answer, category, sort_order)
SELECT q, a, c, s FROM (VALUES
    ('Who can participate in Technologia 2.0?', 'All registered students across departments and partner colleges can create a single Technologia 2.0 account and register for multiple events.', 'General', 1),
    ('How does team registration work?', 'The team leader registers for a team event, creates the team, enters member details, and receives a unique Team Registration ID & QR pass.', 'Registrations', 2),
    ('Why are CS, IT, and DS excluded from the Best Department Trophy?', 'Computer Science, Information Technology, and Data Science are the three organising departments of Technologia 2.0. To preserve fairness, their students still win individual awards and prizes, while non-organising departments compete for the Best Department Trophy.', 'PR & Leaderboard', 3),
    ('How do I verify my Technologia 2.0 certificate?', 'Every issued certificate carries a unique Certificate ID and QR code. Visit /verify-certificate and enter the ID or scan the QR code to confirm authenticity.', 'Certificates', 4)
) AS v(q, a, c, s)
WHERE NOT EXISTS (SELECT 1 FROM public.faqs LIMIT 1);
