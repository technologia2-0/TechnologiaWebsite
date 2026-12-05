import * as React from "react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Footer } from "@/components/layout/Footer";
import { MultiverseBackdrop } from "@/components/public/MultiverseBackdrop";
import { getAuthProfile, isStaffProfile } from "@/lib/rbac";
import { createClient } from "@/utils/supabase/server";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getAuthProfile();
  const supabase = await createClient();
  const { data: settings } = await supabase.from("platform_settings").select("*").limit(1).maybeSingle();

  return (
    <div className="relative flex min-h-screen flex-col bg-[#050806] text-[#F5F7F5]">
      <MultiverseBackdrop />
      <PublicNavbar isAuthenticated={!!user} isStaff={isStaffProfile(profile)} />
      <main className="relative z-10 flex-1">{children}</main>
      <Footer
        contactEmail={settings?.contact_email}
        contactPhone={settings?.contact_phone}
        address={settings?.address}
      />
    </div>
  );
}
