import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Ticket,
  CheckCircle2,
  Calendar,
  Award,
  Bell,
  ArrowRight,
  QrCode,
} from "lucide-react";
import { getAuthProfile } from "@/lib/rbac";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { QrCodeDisplay } from "@/components/ui/QrCodeDisplay";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function StudentDashboardOverviewPage() {
  const { supabase, user, profile } = await getAuthProfile();
  if (!user) redirect("/login");

  const [
    { data: registrations },
    { data: certificates },
    { data: notifications },
    { data: results },
  ] = await Promise.all([
    supabase
      .from("registrations")
      .select("*, events(id, title, slug, date, time, venue, category, status)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("certificates")
      .select("id, certificate_code, certificate_type, events(title)")
      .eq("user_id", user.id),
    supabase
      .from("notification_recipients")
      .select("*, notifications(title, message, type, created_at)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("results")
      .select("*, events(title)")
      .eq("user_id", user.id)
      .eq("is_locked", true),
  ]);

  const regs = (registrations ?? []).filter((r) => r.status !== "cancelled");
  const confirmedRegs = regs.filter((r) => r.status === "approved");
  const unreadNotifs = (notifications ?? []).filter((n) => !n.is_read).length;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-[#C62828]/40 bg-[radial-gradient(circle_at_top_right,rgba(198,40,40,0.22),#151515_65%)] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="crimson">TECHNOLOGIA 2.0 • STUDENT COMMAND</Badge>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-black text-white">
            Welcome back, {profile?.full_name || "Participant"}
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            {profile?.college_name || "Technologia Host Institute"} •{" "}
            {(profile?.department_code || profile?.department || "CS").toUpperCase()} •{" "}
            {profile?.course || "Student"} {profile?.year_semester ? `(${profile.year_semester})` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/registrations">
            <Button>
              Register for Events <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard/profile">
            <Button variant="outline">Edit Profile</Button>
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A1A1AA]">
            <span>Total Registrations</span>
            <Ticket className="h-4 w-4 text-[#C62828]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-black text-white">{regs.length}</p>
        </div>
        <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A1A1AA]">
            <span>Confirmed Passes</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-black text-white">{confirmedRegs.length}</p>
        </div>
        <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A1A1AA]">
            <span>Unread Alerts</span>
            <Bell className="h-4 w-4 text-[#C62828]" />
          </div>
          <p className="mt-2 font-mono text-3xl font-black text-white">{unreadNotifs}</p>
        </div>
        <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#A1A1AA]">
            <span>Certificates</span>
            <Award className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-black text-white">
            {(certificates ?? []).length}
          </p>
        </div>
      </div>

      {/* Active Registrations & QR Passes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <QrCode className="h-5 w-5 text-[#C62828]" /> Your Event Passes
            </h2>
            <Link href="/dashboard/registrations" className="text-xs font-semibold text-[#C62828] hover:underline">
              Manage All →
            </Link>
          </div>

          {regs.length === 0 ? (
            <EmptyState
              title="No Event Registrations Yet"
              description="Register for Quantum Keys, Infinity Imagination, Lost Dimensions, and more to receive your QR passes."
              action={
                <Link href="/dashboard/registrations">
                  <Button size="sm">Register Now</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-4">
              {regs.slice(0, 3).map((reg) => {
                const ev = reg.events as {
                  title?: string;
                  date?: string;
                  time?: string;
                  venue?: string;
                } | null;
                const qrPayload = JSON.stringify({
                  registrationId: reg.id,
                  registrationCode: reg.registration_code,
                  qrToken: reg.qr_token,
                  eventId: reg.event_id,
                });

                return (
                  <div
                    key={reg.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            reg.status === "approved"
                              ? "success"
                              : reg.status === "rejected"
                              ? "danger"
                              : "warning"
                          }
                          className="capitalize"
                        >
                          {reg.status}
                        </Badge>
                        <span className="font-mono text-xs text-zinc-400">
                          {reg.registration_code}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white">{ev?.title || "Event"}</h3>
                      <p className="text-xs text-[#A1A1AA] flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#C62828]" />
                        {ev?.date || "14–16 Dec 2026"} {ev?.time ? `• ${ev.time}` : ""} •{" "}
                        {ev?.venue || "Main Campus"}
                      </p>
                    </div>
                    <QrCodeDisplay value={qrPayload} size={88} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Notifications + Results Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Recent Alerts</h2>
              <Link href="/dashboard/notifications" className="text-xs text-[#C62828] hover:underline">
                View all
              </Link>
            </div>
            {(notifications ?? []).length === 0 ? (
              <p className="text-xs text-[#A1A1AA]">No notifications received yet.</p>
            ) : (
              <div className="space-y-3">
                {(notifications ?? []).map((nr) => {
                  const n = nr.notifications as {
                    title?: string;
                    message?: string;
                    created_at?: string;
                  } | null;
                  return (
                    <div
                      key={nr.id}
                      className="rounded-xl border border-[#303030] bg-[#151515] p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-white truncate">
                          {n?.title || "Notification"}
                        </p>
                        {!nr.is_read && <span className="h-2 w-2 rounded-full bg-[#C62828]" />}
                      </div>
                      <p className="text-xs text-[#A1A1AA] line-clamp-2">{n?.message}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-5 space-y-3">
            <h2 className="text-base font-bold text-white">Your Verified Results</h2>
            {(results ?? []).length === 0 ? (
              <p className="text-xs text-[#A1A1AA]">
                Event results will appear here once locked by the organising committee.
              </p>
            ) : (
              <div className="space-y-2">
                {(results ?? []).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-xl border border-[#303030] bg-[#151515] px-3 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-white">
                      {(r.events as { title?: string } | null)?.title}
                    </span>
                    <Badge variant="crimson" className="uppercase">
                      {r.position} (+{r.points_awarded} PR)
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
