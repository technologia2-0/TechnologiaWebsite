import * as React from "react";
import { redirect } from "next/navigation";
import { getAuthProfile, isStaffProfile } from "@/lib/rbac";
import { StudentSidebar } from "@/components/layout/StudentSidebar";

export default async function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, user, profile } = await getAuthProfile();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const [{ count: recipientUnread }, { count: directUnread }] = await Promise.all([
    supabase
      .from("notification_recipients")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
  ]);

  const unreadCount = (recipientUnread ?? 0) + (directUnread ?? 0);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-[#070809] text-[#F5F7F5]">
      <StudentSidebar
        studentName={profile?.full_name || user.email || "Student"}
        department={profile?.department_code || profile?.department || "CS"}
        unreadCount={unreadCount}
        isStaff={isStaffProfile(profile)}
      />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
