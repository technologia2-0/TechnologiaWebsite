import { createClient } from "@/utils/supabase/server";
import type { Profile, StaffRoleKey } from "@/types/database";

export type PermissionKey =
  | "overview.view"
  | "events.view"
  | "events.manage"
  | "registrations.view"
  | "registrations.manage"
  | "students.view"
  | "students.manage"
  | "notifications.create"
  | "notifications.publish"
  | "attendance.scan"
  | "attendance.override"
  | "results.edit"
  | "results.publish"
  | "certificates.manage"
  | "committee.manage"
  | "sponsors.manage"
  | "gallery.manage"
  | "schedule.manage"
  | "analytics.view"
  | "reports.export"
  | "tasks.manage"
  | "helpdesk.manage"
  | "roles.manage"
  | "settings.manage";

const ALL_PERMISSIONS: PermissionKey[] = [
  "overview.view",
  "events.view",
  "events.manage",
  "registrations.view",
  "registrations.manage",
  "students.view",
  "students.manage",
  "notifications.create",
  "notifications.publish",
  "attendance.scan",
  "attendance.override",
  "results.edit",
  "results.publish",
  "certificates.manage",
  "committee.manage",
  "sponsors.manage",
  "gallery.manage",
  "schedule.manage",
  "analytics.view",
  "reports.export",
  "tasks.manage",
  "helpdesk.manage",
  "roles.manage",
  "settings.manage",
];

export const ROLE_PERMISSION_FALLBACK: Record<StaffRoleKey, PermissionKey[]> = {
  super_admin: ALL_PERMISSIONS,
  chairperson: ALL_PERMISSIONS.filter((p) => p !== "roles.manage"),
  vcp: ALL_PERMISSIONS.filter((p) => p !== "roles.manage" && p !== "settings.manage"),
  event_head: [
    "overview.view",
    "events.view",
    "events.manage",
    "registrations.view",
    "registrations.manage",
    "students.view",
    "attendance.scan",
    "attendance.override",
    "results.edit",
    "schedule.manage",
    "analytics.view",
    "tasks.manage",
    "helpdesk.manage",
  ],
  coordinator: [
    "overview.view",
    "events.view",
    "events.manage",
    "registrations.view",
    "registrations.manage",
    "attendance.scan",
    "results.edit",
    "schedule.manage",
    "tasks.manage",
    "helpdesk.manage",
  ],
  core_advisory: [
    "overview.view",
    "events.view",
    "registrations.view",
    "students.view",
    "analytics.view",
    "reports.export",
  ],
  logistics: ["overview.view", "schedule.manage", "attendance.scan", "tasks.manage", "registrations.view"],
  pr_team: ["overview.view", "notifications.create", "sponsors.manage", "gallery.manage", "committee.manage", "tasks.manage"],
  volunteer: ["overview.view", "attendance.scan", "registrations.view"],
  student: [],
};

export const STAFF_ROLES: StaffRoleKey[] = [
  "super_admin",
  "chairperson",
  "vcp",
  "event_head",
  "coordinator",
  "core_advisory",
  "logistics",
  "pr_team",
  "volunteer",
];

export function resolveEffectiveRoleKey(profile: Partial<Profile> | null | undefined): StaffRoleKey {
  if (!profile) return "student";
  if (profile.role_key && STAFF_ROLES.includes(profile.role_key)) {
    return profile.role_key;
  }
  switch (profile.role) {
    case "super_admin":
      return "super_admin";
    case "admin":
      return "chairperson";
    case "coordinator":
      return "coordinator";
    case "volunteer":
      return "volunteer";
    default:
      return "student";
  }
}

export function isStaffProfile(profile: Partial<Profile> | null | undefined): boolean {
  if (!profile || profile.is_active === false) return false;
  return resolveEffectiveRoleKey(profile) !== "student";
}

export function roleHasPermission(roleKey: StaffRoleKey, permission: PermissionKey): boolean {
  return ROLE_PERMISSION_FALLBACK[roleKey]?.includes(permission) ?? false;
}

export async function getAuthProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, profile: null, roleKey: "student" as StaffRoleKey, permissions: [] as string[] };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const roleKey = resolveEffectiveRoleKey(profile as Profile | null);

  let permissions: string[] = ROLE_PERMISSION_FALLBACK[roleKey] ?? [];
  if (roleKey !== "student") {
    const { data: dbPerms } = await supabase
      .from("role_permissions")
      .select("permission_key")
      .eq("role_key", roleKey);
    if (dbPerms && dbPerms.length > 0) {
      permissions = dbPerms.map((row) => row.permission_key);
    }
  }

  return {
    supabase,
    user,
    profile: profile as Profile | null,
    roleKey,
    permissions,
  };
}

export async function requireStaffPermission(permission: PermissionKey) {
  const ctx = await getAuthProfile();
  if (!ctx.user || !ctx.profile) {
    throw new Error("Authentication required.");
  }
  if (!isStaffProfile(ctx.profile)) {
    throw new Error("Access denied: Staff privileges required.");
  }
  if (ctx.roleKey !== "super_admin" && !ctx.permissions.includes(permission)) {
    throw new Error(`Access denied: Missing permission (${permission}).`);
  }
  return ctx;
}

export async function logAuditAction(params: {
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.from("audit_logs").insert({
      user_id: user?.id ?? null,
      action: params.action,
      entity: params.entity,
      entity_id: params.entityId ?? null,
      details: params.details ?? {},
    });
  } catch (err) {
    console.error("Audit log insert failed:", err);
  }
}
