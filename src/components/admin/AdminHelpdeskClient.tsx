"use client";

import * as React from "react";
import { LifeBuoy, Send } from "lucide-react";
import { updateHelpdeskTicketAction } from "@/app/admin/helpdesk/actions";
import type { HelpdeskTicketRecord } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

export function AdminHelpdeskClient({
  tickets,
  staffList,
}: {
  tickets: HelpdeskTicketRecord[];
  staffList: Array<{ id: string; full_name: string }>;
}) {
  const [selected, setSelected] = React.useState<HelpdeskTicketRecord | null>(tickets[0] ?? null);
  const [status, setStatus] = React.useState<HelpdeskTicketRecord["status"]>(
    tickets[0]?.status ?? "open"
  );
  const [assignedTo, setAssignedTo] = React.useState(tickets[0]?.assigned_to ?? "");
  const [reply, setReply] = React.useState(tickets[0]?.resolution_response ?? "");
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const selectTicket = (t: HelpdeskTicketRecord) => {
    setSelected(t);
    setStatus(t.status);
    setAssignedTo(t.assigned_to ?? "");
    setReply(t.resolution_response ?? "");
    setNote("");
  };

  const resolvedTickets = tickets.filter((t) => t.resolved_at);
  const avgResolutionHours =
    resolvedTickets.length > 0
      ? Math.round(
          resolvedTickets.reduce(
            (acc, t) =>
              acc +
              (new Date(t.resolved_at!).getTime() - new Date(t.created_at).getTime()) /
                (1000 * 60 * 60),
            0
          ) / resolvedTickets.length
        )
      : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#303030] pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Participant Helpdesk
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Triage student queries, add internal notes, and dispatch ticket resolutions.
          </p>
        </div>
        <div className="rounded-xl border border-[#303030] bg-[#1D1D1D] px-4 py-2 text-xs">
          Open: <strong>{tickets.filter((t) => t.status === "open").length}</strong> • Avg Resolution:{" "}
          <strong>{avgResolutionHours}h</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-2.5 max-h-[650px] overflow-y-auto">
          {tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTicket(t)}
              className={`w-full text-left rounded-2xl border p-4 space-y-1.5 transition-colors cursor-pointer ${
                selected?.id === t.id
                  ? "border-[#C62828] bg-[#1D1D1D]"
                  : "border-[#303030] bg-[#151515] hover:border-zinc-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-400">{t.ticket_code}</span>
                <Badge
                  variant={
                    t.status === "resolved" || t.status === "closed"
                      ? "success"
                      : t.status === "in_progress"
                      ? "warning"
                      : "crimson"
                  }
                  className="capitalize"
                >
                  {t.status.replace("_", " ")}
                </Badge>
              </div>
              <p className="font-bold text-sm text-white">{t.subject}</p>
              <p className="text-xs text-[#A1A1AA]">
                {t.requester_name} ({t.requester_email})
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7">
          {!selected ? (
            <div className="rounded-2xl border border-[#303030] bg-[#151515] p-12 text-center text-sm text-[#A1A1AA]">
              <LifeBuoy className="mx-auto h-8 w-8 text-[#C62828] mb-2" />
              Select a ticket to view details and respond.
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                await updateHelpdeskTicketAction({
                  ticketId: selected.id,
                  status,
                  assigned_to: assignedTo || null,
                  resolution_response: reply,
                  internal_note: note,
                });
                setBusy(false);
                setNote("");
              }}
              className="rounded-2xl border border-[#303030] bg-[#1D1D1D] p-6 space-y-4"
            >
              <div className="border-b border-[#303030] pb-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#C62828]">{selected.ticket_code}</span>
                  <span className="text-xs text-[#A1A1AA]">
                    {new Date(selected.created_at).toLocaleString()}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white">{selected.subject}</h2>
                <p className="text-xs text-[#A1A1AA]">
                  From: {selected.requester_name} ({selected.requester_email}) • Category: {selected.category}
                </p>
              </div>

              <div className="rounded-xl border border-[#303030] bg-[#151515] p-4 text-sm text-zinc-200 whitespace-pre-line">
                {selected.description}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as HelpdeskTicketRecord["status"])}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </Select>
                <Select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
                  <option value="">Unassigned</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.full_name}</option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A1A1AA]">
                  Response to Student (sends notification if registered)
                </label>
                <Textarea
                  rows={3}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write official response..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A1A1AA]">Add Internal Note</label>
                <Input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Private staff note..."
                />
              </div>

              {(selected.internal_notes ?? []).length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-white">Internal Notes</p>
                  {selected.internal_notes.map((n, idx) => (
                    <p key={idx} className="rounded-lg bg-[#151515] px-3 py-2 text-xs text-[#A1A1AA]">
                      <strong className="text-zinc-200">{n.author}:</strong> {n.note}
                    </p>
                  ))}
                </div>
              )}

              <Button type="submit" disabled={busy}>
                <Send className="h-4 w-4" /> {busy ? "Updating..." : "Save & Update Ticket"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
