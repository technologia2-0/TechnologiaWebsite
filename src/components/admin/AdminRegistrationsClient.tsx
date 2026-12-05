"use client";

import * as React from "react";
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Ban,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { updateRegistrationStatusAction } from "@/app/admin/registrations/actions";
import { Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";

export interface AdminRegRow {
  id: string;
  registration_code: string | null;
  registration_type: string;
  status: string;
  checked_in: boolean;
  checked_in_at: string | null;
  submission_url: string | null;
  submission_notes: string | null;
  created_at: string;
  event: { id: string; title: string } | null;
  profile: {
    id: string;
    full_name: string;
    email: string | null;
    phone: string | null;
    department_code: string | null;
    college_name: string | null;
    course: string | null;
    year_semester: string | null;
    student_identifier: string | null;
  } | null;
  team: {
    name: string;
    team_code: string | null;
    project_title: string | null;
    problem_statement: string | null;
    proposed_solution: string | null;
    team_members?: Array<{
      member_name: string;
      member_email: string | null;
      department: string | null;
      roll_number: string | null;
      role_in_team: string;
    }>;
  } | null;
  answers?: Array<{ field_label: string | null; field_key: string; answer_text: string | null; file_url: string | null }>;
}

const PAGE_SIZE = 20;

export function AdminRegistrationsClient({
  rows,
  events,
  canManage,
}: {
  rows: AdminRegRow[];
  events: Array<{ id: string; title: string }>;
  canManage: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const [eventFilter, setEventFilter] = React.useState("all");
  const [deptFilter, setDeptFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [dateFilter, setDateFilter] = React.useState("");
  const [page, setPage] = React.useState(1);

  const [detailRow, setDetailRow] = React.useState<AdminRegRow | null>(null);
  const [confirmAction, setConfirmAction] = React.useState<{
    id: string;
    status: "approved" | "rejected" | "cancelled";
    code: string;
  } | null>(null);
  const [reason, setReason] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const filtered = React.useMemo(() => {
    return rows.filter((r) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        (r.registration_code ?? "").toLowerCase().includes(q) ||
        (r.profile?.full_name ?? "").toLowerCase().includes(q) ||
        (r.profile?.email ?? "").toLowerCase().includes(q) ||
        (r.team?.name ?? "").toLowerCase().includes(q);
      const matchesEvent = eventFilter === "all" || r.event?.id === eventFilter;
      const dept = (r.profile?.department_code || "").toUpperCase();
      const matchesDept = deptFilter === "all" || dept === deptFilter;
      const matchesStatus = statusFilter === "all" || r.status === statusFilter;
      const matchesDate = !dateFilter || r.created_at.slice(0, 10) === dateFilter;
      return matchesQ && matchesEvent && matchesDept && matchesStatus && matchesDate;
    });
  }, [rows, query, eventFilter, deptFilter, statusFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const exportCsv = () => {
    const header = [
      "Registration ID",
      "Student Name",
      "Email",
      "Department",
      "Event",
      "Mode",
      "Team",
      "Status",
      "Checked In",
      "Created At",
    ];
    const csvRows = [
      header.join(","),
      ...filtered.map((r) =>
        [
          r.registration_code || "",
          r.profile?.full_name || "",
          r.profile?.email || "",
          r.profile?.department_code || "",
          r.event?.title || "",
          r.registration_type,
          r.team?.name || "",
          r.status,
          r.checked_in ? "Yes" : "No",
          r.created_at,
        ]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];
    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `technologia-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setBusy(true);
    await updateRegistrationStatusAction({
      registrationId: confirmAction.id,
      status: confirmAction.status,
      reason,
    });
    setBusy(false);
    setConfirmAction(null);
    setReason("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#23272B] pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Registration Management
          </h1>
          <p className="text-sm text-[#9BA3AB]">
            {filtered.length} matching registrations • Search, inspect teams, approve, reject, or export.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" /> Export Filtered CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 rounded-2xl border border-[#23272B] bg-[#0E1012] p-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#687078]" />
          <Input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search name, email, Reg ID, or team..."
            className="pl-10"
          />
        </div>
        <Select value={eventFilter} onChange={(e) => { setEventFilter(e.target.value); setPage(1); }}>
          <option value="all">All Events</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </Select>
        <Select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setPage(1); }}>
          <option value="all">All Departments</option>
          {["CS", "IT", "DS", "EXTC", "MECH", "CIVIL", "OTHER"].map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-2">
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </Select>
          <Input type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }} />
        </div>
      </div>

      {paged.length === 0 ? (
        <EmptyState
          title="No Registrations Found"
          description="Adjust your search or filter criteria to inspect participant registrations."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#23272B] bg-[#131619]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#23272B] bg-[#0E1012] text-[11px] uppercase tracking-wider text-[#9BA3AB]">
              <tr>
                <th className="px-4 py-3.5">Reg ID</th>
                <th className="px-4 py-3.5">Participant</th>
                <th className="px-4 py-3.5">Dept</th>
                <th className="px-4 py-3.5">Event</th>
                <th className="px-4 py-3.5">Type / Team</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Check-In</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#23272B]">
              {paged.map((r) => (
                <tr key={r.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono font-bold text-white">
                    {r.registration_code || r.id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{r.profile?.full_name || "Unknown"}</div>
                    <div className="text-[#9BA3AB]">{r.profile?.email}</div>
                  </td>
                  <td className="px-4 py-3 uppercase text-zinc-300">
                    {r.profile?.department_code || "N/A"}
                  </td>
                  <td className="px-4 py-3 font-medium text-white">{r.event?.title || "Event"}</td>
                  <td className="px-4 py-3 text-zinc-300">
                    <span className="capitalize">{r.registration_type}</span>
                    {r.team?.name && <span className="block text-[#9BA3AB]">{r.team.name}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        r.status === "approved"
                          ? "success"
                          : r.status === "rejected"
                          ? "danger"
                          : r.status === "cancelled"
                          ? "outline"
                          : "warning"
                      }
                      className="capitalize"
                    >
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {r.checked_in ? (
                      <Badge variant="emerald">Present</Badge>
                    ) : (
                      <span className="text-[#687078]">Not scanned</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailRow(r)}
                        className="rounded-lg border border-[#23272B] p-1.5 text-zinc-300 hover:border-white"
                        title="View details"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {canManage && r.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              id: r.id,
                              status: "approved",
                              code: r.registration_code || "",
                            })
                          }
                          className="rounded-lg border border-emerald-700/50 p-1.5 text-emerald-400 hover:bg-emerald-950/40"
                          title="Approve"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canManage && r.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              id: r.id,
                              status: "rejected",
                              code: r.registration_code || "",
                            })
                          }
                          className="rounded-lg border border-amber-600/60 p-1.5 text-amber-400 hover:bg-amber-950/40"
                          title="Reject"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canManage && r.status !== "cancelled" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              id: r.id,
                              status: "cancelled",
                              code: r.registration_code || "",
                            })
                          }
                          className="rounded-lg border border-[#23272B] p-1.5 text-zinc-400 hover:text-white"
                          title="Cancel"
                        >
                          <Ban className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#9BA3AB]">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        open={!!detailRow}
        onClose={() => setDetailRow(null)}
        title={`Registration ${detailRow?.registration_code || ""}`}
        subtitle={detailRow?.event?.title}
      >
        {detailRow && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#23272B] bg-[#131619] p-4 text-xs">
              <div><span className="text-[#9BA3AB]">Name:</span> <strong className="text-white">{detailRow.profile?.full_name}</strong></div>
              <div><span className="text-[#9BA3AB]">Email:</span> <strong className="text-white">{detailRow.profile?.email}</strong></div>
              <div><span className="text-[#9BA3AB]">Phone:</span> <strong className="text-white">{detailRow.profile?.phone || "N/A"}</strong></div>
              <div><span className="text-[#9BA3AB]">Dept:</span> <strong className="text-white">{detailRow.profile?.department_code}</strong></div>
              <div><span className="text-[#9BA3AB]">College:</span> <strong className="text-white">{detailRow.profile?.college_name}</strong></div>
              <div><span className="text-[#9BA3AB]">Course / Year:</span> <strong className="text-white">{detailRow.profile?.course} ({detailRow.profile?.year_semester})</strong></div>
            </div>

            {detailRow.team && (
              <div className="space-y-2 rounded-xl border border-[#23272B] bg-[#131619] p-4 text-xs">
                <p className="font-bold text-white">Team: {detailRow.team.name} ({detailRow.team.team_code})</p>
                {detailRow.team.project_title && <p className="text-zinc-300">Project: {detailRow.team.project_title}</p>}
                {detailRow.team.problem_statement && <p className="text-[#9BA3AB]">Problem: {detailRow.team.problem_statement}</p>}
                {detailRow.team.proposed_solution && <p className="text-[#9BA3AB]">Solution: {detailRow.team.proposed_solution}</p>}
                <div className="pt-2 space-y-1">
                  <p className="font-semibold text-[#00A859]">Roster:</p>
                  {(detailRow.team.team_members ?? []).map((m, idx) => (
                    <p key={idx} className="text-zinc-300">
                      • {m.member_name} ({m.role_in_team}) {m.department ? `— ${m.department}` : ""} {m.roll_number ? `[${m.roll_number}]` : ""}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {(detailRow.submission_url || detailRow.submission_notes) && (
              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-4 text-xs space-y-1">
                <p className="font-bold text-white">Submission Details</p>
                {detailRow.submission_url && (
                  <a href={detailRow.submission_url} target="_blank" rel="noreferrer" className="text-[#00A859] underline break-all">
                    {detailRow.submission_url}
                  </a>
                )}
                {detailRow.submission_notes && <p className="text-[#9BA3AB]">{detailRow.submission_notes}</p>}
              </div>
            )}

            {detailRow.answers && detailRow.answers.length > 0 && (
              <div className="rounded-xl border border-[#23272B] bg-[#131619] p-4 text-xs space-y-2">
                <p className="font-bold text-white">Custom Form Answers</p>
                {detailRow.answers.map((a, idx) => (
                  <div key={idx} className="border-b border-[#23272B] pb-1.5 last:border-0">
                    <span className="text-[#9BA3AB]">{a.field_label || a.field_key}: </span>
                    <span className="text-white">{a.answer_text || a.file_url || "—"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        loading={busy}
        title={`Mark Registration ${confirmAction?.status?.toUpperCase()}?`}
        description={`Confirm updating registration ${confirmAction?.code} to "${confirmAction?.status}". This action is recorded in audit logs.`}
        confirmLabel="Confirm Update"
      />
    </div>
  );
}
