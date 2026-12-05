import { requireStaffPermission } from "@/lib/rbac";
import { getLeaderboardData } from "@/lib/public-data";
import { AdminLeaderboardClient } from "@/components/admin/AdminLeaderboardClient";

export const dynamic = "force-dynamic";

export default async function AdminLeaderboardPage() {
  const { roleKey, permissions } = await requireStaffPermission("results.edit");
  const data = await getLeaderboardData();
  const canPublish = roleKey === "super_admin" || permissions.includes("results.publish");

  return (
    <AdminLeaderboardClient
      isPublished={data.isPublished}
      currentDay={data.currentDay}
      eligibleStandings={data.eligibleStandings}
      organisingStandings={data.organisingStandings}
      canPublish={canPublish}
    />
  );
}
