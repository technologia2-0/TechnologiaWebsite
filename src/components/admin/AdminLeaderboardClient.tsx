"use client";

import * as React from "react";
import { Trophy, Lock, Unlock, ShieldAlert } from "lucide-react";
import { toggleLeaderboardPublishAction } from "@/app/admin/results/actions";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

interface DeptStanding {
  department: string;
  totalPoints: number;
  winsCount: number;
  isOrganising: boolean;
  isTrophyEligible: boolean;
}

export function AdminLeaderboardClient({
  isPublished,
  currentDay,
  eligibleStandings,
  organisingStandings,
  canPublish,
}: {
  isPublished: boolean;
  currentDay: number;
  eligibleStandings: DeptStanding[];
  organisingStandings: DeptStanding[];
  canPublish: boolean;
}) {
  const [day, setDay] = React.useState(currentDay);
  const [confirmNext, setConfirmNext] = React.useState<boolean | null>(null);
  const [busy, setBusy] = React.useState(false);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#23272B] pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Leaderboard Control
          </h1>
          <p className="text-sm text-[#9BA3AB]">
            Control Day-3 public leaderboard release and inspect live departmental PR calculations.
          </p>
        </div>

        {canPublish && (
          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={String(day)}
              onChange={(e) => setDay(Number(e.target.value))}
              className="w-32"
            >
              <option value="1">Fest Day 1</option>
              <option value="2">Fest Day 2</option>
              <option value="3">Fest Day 3</option>
            </Select>
            <Button
              variant={isPublished ? "outline" : "default"}
              onClick={() => setConfirmNext(!isPublished)}
            >
              {isPublished ? (
                <>
                  <Lock className="h-4 w-4" /> Hide Leaderboard
                </>
              ) : (
                <>
                  <Unlock className="h-4 w-4" /> Publish Day 3 Leaderboard
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#00A859]/50 bg-[#0E1012] p-5 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-[#00A859] shrink-0 mt-0.5" />
        <div className="text-sm text-[#9BA3AB]">
          <strong className="text-white">
            Public Status: {isPublished ? "PUBLISHED (Visible to Everyone)" : `HIDDEN (Day ${currentDay} Seal Active)`}
          </strong>
          <p className="mt-1">
            CS, IT, and DS are excluded from the Best Department Trophy. Their individual winners remain visible in event results.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#00A859]" /> Trophy-Eligible Departments
          </h2>
          {eligibleStandings.length === 0 ? (
            <p className="text-sm text-[#9BA3AB]">No PR points awarded to eligible departments yet.</p>
          ) : (
            <div className="space-y-3">
              {eligibleStandings.map((d, idx) => (
                <div
                  key={d.department}
                  className="flex items-center justify-between rounded-xl border border-[#23272B] bg-[#0E1012] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="emerald">#{idx + 1}</Badge>
                    <span className="font-bold text-white">{d.department}</span>
                  </div>
                  <span className="font-mono font-extrabold text-white">{d.totalPoints} PR</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Organising Departments (Excluded from Trophy)</h2>
          {organisingStandings.length === 0 ? (
            <p className="text-sm text-[#9BA3AB]">No individual podium wins recorded for CS/IT/DS yet.</p>
          ) : (
            <div className="space-y-3">
              {organisingStandings.map((d) => (
                <div
                  key={d.department}
                  className="flex items-center justify-between rounded-xl border border-[#23272B] bg-[#0E1012] px-4 py-3"
                >
                  <div>
                    <span className="font-bold text-zinc-200">{d.department}</span>
                    <span className="ml-2 text-xs text-[#9BA3AB]">({d.winsCount} individual wins)</span>
                  </div>
                  <Badge variant="outline">Excluded from Trophy</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmNext !== null}
        onClose={() => setConfirmNext(null)}
        onConfirm={async () => {
          if (confirmNext === null) return;
          setBusy(true);
          await toggleLeaderboardPublishAction(confirmNext, day);
          setBusy(false);
          setConfirmNext(null);
        }}
        loading={busy}
        title={confirmNext ? "Publish Final Leaderboard?" : "Hide Public Leaderboard?"}
        description={
          confirmNext
            ? `This will reveal the Best Department Trophy standings on /leaderboard (Day ${day}).`
            : "This will seal the public leaderboard until Day 3 publication."
        }
        confirmLabel={confirmNext ? "Publish Now" : "Seal Leaderboard"}
      />
    </div>
  );
}
