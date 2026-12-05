import { requireStaffPermission, resolveEffectiveRoleKey } from "@/lib/rbac";
import { AdminRolesClient } from "@/components/admin/AdminRolesClient";

export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const { supabase } = await requireStaffPermission("roles.manage");

  const [{ data: users }, { data: permissions }, { data: rolePermissions }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, department, department_code, role, role_key")
      .order("full_name", { ascending: true })
      .limit(250),
    supabase.from("permissions").select("key, module, description").order("module", { ascending: true }),
    supabase.from("role_permissions").select("role_key, permission_key"),
  ]);

  const formattedUsers = (users ?? []).map((u) => ({
    id: u.id,
    full_name: u.full_name,
    email: u.email,
    department_code: (u.department_code || u.department || "OTHER").toUpperCase(),
    role_key: resolveEffectiveRoleKey(u as never),
  }));

  return (
    <AdminRolesClient
      users={formattedUsers}
      permissions={permissions ?? []}
      rolePermissions={rolePermissions ?? []}
    />
  );
}
