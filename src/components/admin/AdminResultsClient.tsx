"use client";

import * as React from "react";
import { Trophy, Lock, Trash2, Plus } from "lucide-react";
import {
  assignWinnerAction,
  lockEventResultsAction,
  deleteResultAction,
} from "@/app/admin/results/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorBanner } from "@/components/ui/EmptyState";

interface EventOption {
  id: string;
  title: string;
  result_status: string;
}

interface ParticipantOption {
  user_id: string;
  event_id: string;
  full_name: string;
  department_code: string;
  registration_code: string | null;
}

interface ResultRow {
  id: string;
  event_id: string;
  event_title: string;
  user_id: string;
  student_name: string;
  department_code: string;
  position: string;
  points_awarded: number;
  score_metric: string | null;
  is_locked: boolean;
}

export function AdminResultsClient({
  events,
  participants,
  results,
  canPublish,
}: {
  events: EventOption[];
  participants: ParticipantOption[];
  results: ResultRow[];
  canPublish: boolean;
}) {
  const [selectedEventId, setSelectedEventId] = React.useState(events[0]?.id ?? "");
  const [selectedUserId, setSelectedUserId] = React.useState("");
  const [position, setPosition] = React.useState<"first" | "second" | "third">("first");
  const [scoreMetric, setScoreMetric] = React.useState("");
  const [remarks, setRemarks] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [lockTargetEvent, setLockTargetEvent] = React.useState<string | null>(null);

  const eventParticipants = React.useMemo(
    () => participants.filter((p) => p.event_id === selectedEventId),
    [participants, selectedEventId]
  );

  const effectiveUserId =
    selectedUserId && eventParticipants.some((p) => p.user_id === selectedUserId)
      ? selectedUserId
      : eventParticipants[0]?.user_id ?? "";

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !effectiveUserId) {
      setError("Select both an event and a registered participant.");
      return;
    }
    setBusy(true);
    setError(null);
    const res = await assignWinnerAction({
      eventId: selectedEventId,
      userId: effectiveUserId,
      position,
      scoreMetric,
      remarks,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      setScoreMetric("");
      setRemarks("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#23272B] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Results & PR Distribution
        </h1>
        <p className="text-sm text-[#9BA3AB]">
          1st Prize: 100 PR • 2nd Prize: 50 PR • 3rd Prize: 20 PR. CS, IT & DS students win individual awards; excluded from Best Dept Trophy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleAssign}
          className="lg:col-span-5 rounded-2xl border border-[#23272B] bg-[#131619] p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#00A859]" /> Enter Event Winner
          </h2>
          {error && <ErrorBanner message={error} />}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#9BA3AB]">Event</label>
            <Select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)}>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#9BA3AB]">Registered Participant</label>
            <Select value={effectiveUserId} onChange={(e) => setSelectedUserId(e.target.value)}>
              {eventParticipants.length === 0 ? (
                <option value="">No participants registered yet</option>
              ) : (
                eventParticipants.map((p) => (
                  <option key={p.user_id} value={p.user_id}>
                    {p.full_name} ({p.department_code}) — {p.registration_code}
                  </option>
                ))
              )}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#9BA3AB]">Position & Auto PR</label>
            <Select value={position} onChange={(e) => setPosition(e.target.value as typeof position)}>
              <option value="first">First Prize (100 PR Points)</option>
              <option value="second">Second Prize (50 PR Points)</option>
              <option value="third">Third Prize (20 PR Points)</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#9BA3AB]">Score / Metric (Optional)</label>
            <Input
              value={scoreMetric}
              onChange={(e) => setScoreMetric(e.target.value)}
              placeholder="e.g. 98 WPM / 99.2% Accuracy or 94/100"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#9BA3AB]">Judge Remarks (Optional)</label>
            <Input
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Evaluation notes"
            />
          </div>

          <Button type="submit" disabled={busy || eventParticipants.length === 0} className="w-full">
            <Plus className="h-4 w-4" /> {busy ? "Saving..." : "Assign Winner & Calculate PR"}
          </Button>

          {canPublish && selectedEventId && (
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => setLockTargetEvent(selectedEventId)}
            >
              <Lock className="h-4 w-4" /> Lock & Publish Selected Event Results
            </Button>
          )}
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-bold text-white">Recorded Winners ({results.length})</h2>
          <div className="overflow-x-auto rounded-2xl border border-[#23272B] bg-[#131619]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#23272B] bg-[#0E1012] text-[11px] uppercase text-[#9BA3AB]">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Winner</th>
                  <th className="px-4 py-3">Dept</th>
                  <th className="px-4 py-3">Position</th>
                  <th className="px-4 py-3">PR</th>
                  <th className="px-4 py-3">State</th>
                  <th className="px-4 py-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23272B]">
                {results.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold text-white">{r.event_title}</td>
                    <td className="px-4 py-3">
                      <span className="text-white">{r.student_name}</span>
                      {r.score_metric && <span className="block text-[#9BA3AB]">{r.score_metric}</span>}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{r.department_code}</td>
                    <td className="px-4 py-3 uppercase">
                      <Badge variant="emerald">{r.position}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-white">{r.points_awarded}</td>
                    <td className="px-4 py-3">
                      <Badge variant={r.is_locked ? "success" : "warning"}>
                        {r.is_locked ? "Locked" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!r.is_locked && (
                        <button
                          type="button"
                          onClick={() => deleteResultAction(r.id)}
                          className="text-amber-400 hover:text-amber-200"
                          title="Delete draft result"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!lockTargetEvent}
        onClose={() => setLockTargetEvent(null)}
        onConfirm={async () => {
          if (!lockTargetEvent) return;
          setBusy(true);
          await lockEventResultsAction(lockTargetEvent);
          setBusy(false);
          setLockTargetEvent(null);
        }}
        loading={busy}
        title="Lock & Publish Event Results?"
        description="Locking publishes these winners to the public /results page and marks the event as Completed. This action is audited."
        confirmLabel="Lock & Publish"
      />
    </div>
  );
}
