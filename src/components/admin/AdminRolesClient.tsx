"use client";

import * as React from "react";
import { ShieldCheck, Search } from "lucide-react";
import { assignUserRoleAction, toggleRolePermissionAction } from "@/app/admin/roles/actions";
import { STAFF_ROLE_OPTIONS } from "@/lib/constants";
import type { StaffRoleKey } from "@/types/database";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

interface UserRoleRow {
  id: string;
  full_name: string;
  email: string | null;
  department_code: string | null;
  role_key: StaffRoleKey;
}

export function AdminRolesClient({
  users,
  permissions,
  rolePermissions,
}: {
  users: UserRoleRow[];
  permissions: Array<{ key: string; module: string; description: string | null }>;
  rolePermissions: Array<{ role_key: string; permission_key: string }>;
}) {
  const [query, setQuery] = React.useState("");
  const [selectedRole, setSelectedRole] = React.useState<StaffRoleKey>("event_head");

  const permSet = React.useMemo(() => {
    const s = new Set<string>();
    rolePermissions.forEach((rp) => {
      if (rp.role_key === selectedRole) s.add(rp.permission_key);
    });
    return s;
  }, [rolePermissions, selectedRole]);

  const filteredUsers = users.filter((u) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      u.full_name.toLowerCase().includes(q) ||
      (u.email ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-10">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Role-Based Access Control
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Assign staff roles across all 10 hierarchy levels and configure granular module permissions.
        </p>
      </div>

      {/* User Role Assignment */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#00C853]" /> Staff & User Role Assignment
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6E7A72]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search user name or email..."
              className="pl-10"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#26372C] bg-[#101B14]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#26372C] bg-[#0A120D] text-[11px] uppercase text-[#A3ADA5]">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Current Role</th>
                <th className="px-4 py-3 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26372C]">
              {filteredUsers.slice(0, 60).map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <span className="font-bold text-white">{u.full_name}</span>
                    <span className="block text-[#A3ADA5]">{u.email}</span>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{u.department_code || "OTHER"}</td>
                  <td className="px-4 py-3">
                    <Badge variant={u.role_key === "student" ? "outline" : "emerald"}>
                      {u.role_key.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Select
                      value={u.role_key}
                      onChange={(e) => assignUserRoleAction(u.id, e.target.value as StaffRoleKey)}
                      className="w-48 ml-auto h-8 text-xs"
                    >
                      {STAFF_ROLE_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>{opt.label}</option>
                      ))}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Permission Matrix */}
      <section className="rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">Permission Matrix</h2>
            <p className="text-xs text-[#A3ADA5]">
              Select a role to view or toggle its database-enforced capabilities.
            </p>
          </div>
          <Select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as StaffRoleKey)}
            className="w-56"
          >
            {STAFF_ROLE_OPTIONS.filter((r) => r.key !== "student").map((opt) => (
              <option key={opt.key} value={opt.key}>{opt.label}</option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {permissions.map((p) => {
            const granted = permSet.has(p.key);
            return (
              <label
                key={p.key}
                className={`flex items-start gap-3 rounded-xl border p-3.5 text-xs cursor-pointer transition-colors ${
                  granted
                    ? "border-[#00C853]/60 bg-[#0A120D]"
                    : "border-[#26372C] bg-[#0A120D]/50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={granted}
                  disabled={selectedRole === "super_admin"}
                  onChange={(e) => toggleRolePermissionAction(selectedRole, p.key, e.target.checked)}
                  className="mt-0.5"
                />
                <div>
                  <p className="font-mono font-bold text-white">{p.key}</p>
                  <p className="text-[#A3ADA5]">{p.description}</p>
                </div>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
