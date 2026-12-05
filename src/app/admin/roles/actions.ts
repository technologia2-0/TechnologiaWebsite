"use server";

import { revalidatePath } from "next/cache";
import { requireStaffPermission, logAuditAction } from "@/lib/rbac";
import type { StaffRoleKey } from "@/types/database";

function mapRoleKeyToLegacyEnum(roleKey: StaffRoleKey): "student" | "volunteer" | "coordinator" | "admin" | "super_admin" {
  switch (roleKey) {
    case "super_admin":
      return "super_admin";
    case "chairperson":
    case "vcp":
    case "event_head":
    case "core_advisory":
      return "admin";
    case "coordinator":
    case "logistics":
    case "pr_team":
      return "coordinator";
    case "volunteer":
      return "volunteer";
    default:
      return "student";
  }
}

export async function assignUserRoleAction(userId: string, roleKey: StaffRoleKey) {
  const { supabase } = await requireStaffPermission("roles.manage");

  const { error } = await supabase
    .from("profiles")
    .update({
      role_key: roleKey,
      role: mapRoleKeyToLegacyEnum(roleKey),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) return { error: error.message };

  await logAuditAction({
    action: "ASSIGN_ROLE",
    entity: "profiles",
    entityId: userId,
    details: { role_key: roleKey },
  });

  revalidatePath("/admin/roles");
  return { error: null };
}

export async function toggleRolePermissionAction(
  roleKey: string,
  permissionKey: string,
  grant: boolean
) {
  const { supabase } = await requireStaffPermission("roles.manage");

  if (grant) {
    await supabase
      .from("role_permissions")
      .upsert({ role_key: roleKey, permission_key: permissionKey }, { onConflict: "role_key,permission_key" });
  } else {
    await supabase
      .from("role_permissions")
      .delete()
      .eq("role_key", roleKey)
      .eq("permission_key", permissionKey);
  }

  await logAuditAction({
    action: grant ? "GRANT_PERMISSION" : "REVOKE_PERMISSION",
    entity: "role_permissions",
    details: { role_key: roleKey, permission_key: permissionKey },
  });

  revalidatePath("/admin/roles");
}
