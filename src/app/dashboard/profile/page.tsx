import { redirect } from "next/navigation";
import { getAuthProfile } from "@/lib/rbac";
import { ProfileFormClient } from "@/components/student/ProfileFormClient";
import { HelpdeskForm } from "@/components/public/HelpdeskForm";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export default async function StudentProfilePage() {
  const { supabase, user, profile } = await getAuthProfile();
  if (!user) redirect("/login");

  const [{ data: tickets }, { data: events }] = await Promise.all([
    supabase
      .from("helpdesk_tickets")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("events").select("id, title").order("title", { ascending: true }),
  ]);

  return (
    <div className="space-y-10">
      <div className="border-b border-[#23272B] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Profile & Helpdesk Support
        </h1>
        <p className="text-sm text-[#9BA3AB]">
          Keep your student details accurate for certificates and attendance verification.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 rounded-2xl border border-[#23272B] bg-[#131619] p-6">
          <h2 className="text-lg font-bold text-white mb-5">Student Information</h2>
          <ProfileFormClient profile={profile} email={user.email ?? ""} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">My Helpdesk Tickets</h2>
            {!tickets || tickets.length === 0 ? (
              <p className="text-xs text-[#9BA3AB]">No support queries submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {tickets.map((t) => (
                  <div key={t.id} className="rounded-xl border border-[#23272B] bg-[#0E1012] p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-zinc-400">{t.ticket_code}</span>
                      <Badge
                        variant={
                          t.status === "resolved" || t.status === "closed" ? "success" : "warning"
                        }
                        className="capitalize"
                      >
                        {t.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-sm font-bold text-white">{t.subject}</p>
                    {t.resolution_response && (
                      <p className="text-xs text-emerald-300 border-t border-[#23272B] pt-2">
                        Reply: {t.resolution_response}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6">
            <h2 className="text-lg font-bold text-white mb-4">Submit New Query</h2>
            <HelpdeskForm
              defaultName={profile?.full_name ?? ""}
              defaultEmail={user.email ?? ""}
              events={(events ?? []).map((e) => ({ id: e.id, title: e.title }))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
