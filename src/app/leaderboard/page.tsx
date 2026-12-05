import type { Metadata } from "next";
import { Lock, Trophy, ShieldAlert, Award } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getLeaderboardData } from "@/lib/public-data";
import { Badge } from "@/components/ui/Badge";

export const metadata: Metadata = {
  title: "PR Leaderboard",
  description:
    "Departmental PR Point standings for the Technologia 2.0 Best Department Trophy.",
};

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const { isPublished, currentDay, eligibleStandings, organisingStandings } =
    await getLeaderboardData();

  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-16 space-y-10">
        <header className="space-y-3 border-b border-[#23272B] pb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            BEST DEPARTMENT TROPHY • PR ENGINE
          </p>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl font-black text-metallic">
            Departmental Leaderboard
          </h1>
          <p className="text-base text-[#9BA3AB]">
            Scoring: 1st Prize = 100 PR • 2nd Prize = 50 PR • 3rd Prize = 20 PR.
          </p>
        </header>

        <div className="rounded-2xl border border-[#00A859]/40 bg-[#0E1012] p-5 flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-[#00A859] shrink-0 mt-0.5" />
          <p className="text-sm text-[#9BA3AB]">
            <strong className="text-[#F5F7F5]">Competition Rule:</strong> Computer Science (CS),
            Information Technology (IT), and Data Science (DS) are the organising departments and are
            excluded from the Best Department Trophy standings. Their individual students remain
            eligible for individual/team awards.
          </p>
        </div>

        {!isPublished ? (
          <div className="rounded-3xl border border-[#00A859]/40 bg-[#0E1012] p-12 text-center space-y-4 ">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00A859]/50 bg-[#1A1E22] text-[#34D399]">
              <Lock className="h-7 w-7" />
            </div>
            <Badge variant="emerald">Fest Day {currentDay} • Classified Protocol</Badge>
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#F5F7F5]">
              Departmental Standings Sealed Until Day 3
            </h2>
            <p className="mx-auto max-w-lg text-sm text-[#9BA3AB] leading-relaxed">
              Per Technologia 2.0 competition policy, the Best Department Trophy leaderboard remains
              hidden during Days 1 and 2 and will be unlocked on Day 3 by authorised fest administrators.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#F5F7F5] flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[#00A859]" /> Trophy-Eligible Department Rankings
              </h2>
              {eligibleStandings.length === 0 ? (
                <p className="rounded-xl border border-[#23272B] bg-[#131619] p-6 text-sm text-[#9BA3AB]">
                  No PR points recorded for eligible departments yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {eligibleStandings.map((row, idx) => (
                    <div
                      key={row.department}
                      className="flex items-center justify-between rounded-2xl border border-[#23272B] bg-[#131619] px-6 py-4"
                    >
                      <div className="flex items-center gap-4">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00A859]/50 bg-[#0E1012] font-mono text-lg font-extrabold text-[#34D399]">
                          #{idx + 1}
                        </span>
                        <div>
                          <p className="text-lg font-bold text-[#F5F7F5]">{row.department}</p>
                          <p className="text-xs text-[#9BA3AB]">{row.winsCount} podium finishes</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-2xl font-black text-[#34D399]">
                          {row.totalPoints}
                        </p>
                        <p className="text-[10px] uppercase tracking-wider text-[#9BA3AB]">PR Points</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {organisingStandings.length > 0 && (
              <section className="space-y-3 pt-4 border-t border-[#23272B]">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#9BA3AB] flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#B8C0C8]" /> Organising Departments (Individual Awards Only • Excluded from Trophy)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {organisingStandings.map((d) => (
                    <div key={d.department} className="rounded-xl border border-[#23272B] bg-[#0E1012] p-4 flex items-center justify-between">
                      <span className="font-bold text-[#B8C0C8]">{d.department}</span>
                      <span className="font-mono text-sm text-[#9BA3AB]">{d.winsCount} individual wins</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
