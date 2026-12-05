import type { Metadata } from "next";
import { Mail, Phone, MapPin, HelpCircle } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { HelpdeskForm } from "@/components/public/HelpdeskForm";
import { createClient } from "@/utils/supabase/server";
import { getAuthProfile } from "@/lib/rbac";

export const metadata: Metadata = {
  title: "Contact & Helpdesk",
  description: "Reach the Technologia 2.0 organising committee or submit a participant helpdesk ticket.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const supabase = await createClient();
  const [{ profile }, { data: settings }, { data: events }, { data: faqs }] = await Promise.all([
    getAuthProfile(),
    supabase.from("platform_settings").select("*").limit(1).maybeSingle(),
    supabase.from("events").select("id, title").order("title", { ascending: true }),
    supabase.from("faqs").select("*").eq("is_published", true).order("sort_order", { ascending: true }),
  ]);

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 space-y-14">
        <header className="space-y-3 border-b border-[#23272B] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            PARTICIPANT HELPDESK
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Contact & Support
          </h1>
          <p className="max-w-2xl text-base text-[#9BA3AB]">
            Have a question about registrations, team changes, schedules, or certificates? Submit a
            ticket directly to our organisers.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#F5F7F5]">Fest Command Desk</h2>
              <div className="space-y-3 text-sm text-[#9BA3AB]">
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#00A859] mt-1 shrink-0" />
                  <span>{settings?.contact_email || "technologia@college.edu"}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-[#00A859] mt-1 shrink-0" />
                  <span>{settings?.contact_phone || "+91 98765 43210"}</span>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#00A859] mt-1 shrink-0" />
                  <span>{settings?.address || "Main Engineering Campus • CS, IT & DS Blocks"}</span>
                </div>
              </div>
            </div>

            {faqs && faqs.length > 0 && (
              <div className="rounded-2xl border border-[#23272B] bg-[#0E1012] p-6 space-y-4">
                <h2 className="text-base font-bold text-[#F5F7F5] flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[#00A859]" /> Quick FAQs
                </h2>
                <div className="space-y-4">
                  {faqs.map((f) => (
                    <div key={f.id} className="space-y-1 border-b border-[#23272B] pb-3 last:border-0 last:pb-0">
                      <p className="text-xs font-bold text-[#F5F7F5]">{f.question}</p>
                      <p className="text-xs text-[#9BA3AB] leading-relaxed">{f.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-[#23272B] bg-[#131619] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#F5F7F5] mb-6">Submit a Helpdesk Query</h2>
            <HelpdeskForm
              defaultName={profile?.full_name ?? ""}
              defaultEmail={profile?.email ?? ""}
              events={(events ?? []).map((e) => ({ id: e.id, title: e.title }))}
            />
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
