import * as React from "react";
import { redirect } from "next/navigation";
import { getAuthProfile, isStaffProfile } from "@/lib/rbac";
import { AdminSidebar } from "@/components/layout/AdminSidebar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, roleKey, permissions } = await getAuthProfile();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (!isStaffProfile(profile)) {
    redirect("/dashboard?error=Access denied. Staff privileges required.");
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-[#070809] text-[#F5F7F5]">
      <AdminSidebar
        staffName={profile?.full_name || user.email || "Organiser"}
        roleKey={roleKey}
        permissions={permissions}
      />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
