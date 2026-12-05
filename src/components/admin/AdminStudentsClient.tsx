"use client";

import * as React from "react";
import { Search, Eye, ShieldOff, ShieldCheck } from "lucide-react";
import { toggleStudentActiveStatusAction } from "@/app/admin/students/actions";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";

export interface StudentDirectoryRow {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  college_name: string | null;
  department_code: string | null;
  course: string | null;
  year_semester: string | null;
  student_identifier: string | null;
  is_active: boolean;
  created_at: string;
  registrations: Array<{
    registration_code: string | null;
    status: string;
    checked_in: boolean;
    event_title: string;
  }>;
  certificatesCount: number;
}

export function AdminStudentsClient({
  students,
  canManage,
}: {
  students: StudentDirectoryRow[];
  canManage: boolean;
}) {
  const [query, setQuery] = React.useState("");
  const [dept, setDept] = React.useState("all");
  const [selected, setSelected] = React.useState<StudentDirectoryRow | null>(null);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQ =
        !q ||
        s.full_name.toLowerCase().includes(q) ||
        (s.email ?? "").toLowerCase().includes(q) ||
        (s.student_identifier ?? "").toLowerCase().includes(q) ||
        s.registrations.some((r) => (r.registration_code ?? "").toLowerCase().includes(q));
      const matchesDept = dept === "all" || (s.department_code || "").toUpperCase() === dept;
      return matchesQ && matchesDept;
    });
  }, [students, query, dept]);

  const handleToggle = async (s: StudentDirectoryRow) => {
    setBusyId(s.id);
    await toggleStudentActiveStatusAction(s.id, !s.is_active);
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Student Directory
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          {filtered.length} student profiles • View participation history, attendance, and certificate counts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl border border-[#26372C] bg-[#0A120D] p-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6E7A72]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, roll ID, or registration code..."
            className="pl-10"
          />
        </div>
        <Select value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="all">All Departments</option>
          {["CS", "IT", "DS", "EXTC", "MECH", "CIVIL", "OTHER"].map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No Students Found"
          description="No student accounts match your current search or department filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#26372C] bg-[#101B14]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#26372C] bg-[#0A120D] text-[11px] uppercase tracking-wider text-[#A3ADA5]">
              <tr>
                <th className="px-4 py-3.5">Student</th>
                <th className="px-4 py-3.5">Department & Course</th>
                <th className="px-4 py-3.5">College</th>
                <th className="px-4 py-3.5">Events</th>
                <th className="px-4 py-3.5">Certs</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#26372C]">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="font-bold text-white">{s.full_name}</div>
                    <div className="text-[#A3ADA5]">{s.email || "No email"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-white">{s.department_code || "OTHER"}</span>
                    <span className="block text-[#A3ADA5]">
                      {s.course || "—"} {s.year_semester ? `(${s.year_semester})` : ""}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{s.college_name || "—"}</td>
                  <td className="px-4 py-3 font-mono font-bold text-white">{s.registrations.length}</td>
                  <td className="px-4 py-3 font-mono text-zinc-300">{s.certificatesCount}</td>
                  <td className="px-4 py-3">
                    <Badge variant={s.is_active ? "success" : "danger"}>
                      {s.is_active ? "Active" : "Suspended"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setSelected(s)}>
                        <Eye className="h-3.5 w-3.5" /> History
                      </Button>
                      {canManage && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === s.id}
                          onClick={() => handleToggle(s)}
                          title={s.is_active ? "Suspend account" : "Activate account"}
                        >
                          {s.is_active ? (
                            <ShieldOff className="h-3.5 w-3.5 text-amber-400" />
                          ) : (
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                          )}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.full_name || "Student Profile"}
        subtitle={selected?.email || undefined}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#26372C] bg-[#101B14] p-4">
              <div><span className="text-[#A3ADA5]">Phone:</span> <strong className="text-white">{selected.phone || "N/A"}</strong></div>
              <div><span className="text-[#A3ADA5]">Student ID:</span> <strong className="text-white">{selected.student_identifier || "N/A"}</strong></div>
              <div><span className="text-[#A3ADA5]">Department:</span> <strong className="text-white">{selected.department_code}</strong></div>
              <div><span className="text-[#A3ADA5]">Certificates:</span> <strong className="text-white">{selected.certificatesCount}</strong></div>
            </div>
            <div className="space-y-2">
              <p className="font-bold uppercase tracking-wider text-white">Event Participation History</p>
              {selected.registrations.length === 0 ? (
                <p className="text-[#A3ADA5]">No event registrations recorded.</p>
              ) : (
                selected.registrations.map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-[#26372C] bg-[#0A120D] px-4 py-2.5"
                  >
                    <div>
                      <p className="font-bold text-white">{r.event_title}</p>
                      <p className="font-mono text-[#A3ADA5]">{r.registration_code}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="outline" className="capitalize">{r.status}</Badge>
                      {r.checked_in && <Badge variant="emerald">Checked In</Badge>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
