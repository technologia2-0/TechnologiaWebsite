"use client";

import * as React from "react";
import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { FileSpreadsheet, FileText, Download, Table } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { isDepartmentTrophyEligible } from "@/lib/constants";

export type ReportType =
  | "student_database"
  | "registration_database"
  | "event_registrations"
  | "department_registrations"
  | "team_registrations"
  | "attendance_report"
  | "absent_participants"
  | "event_winners"
  | "department_pr"
  | "final_leaderboard"
  | "certificate_generation"
  | "notification_history"
  | "complete_fest_summary";

const REPORT_LABELS: Record<ReportType, string> = {
  student_database: "1. Complete Student Database",
  registration_database: "2. Complete Registration Database",
  event_registrations: "3. Event-Wise Registration Report",
  department_registrations: "4. Department-Wise Registration Report",
  team_registrations: "5. Team Registration Report",
  attendance_report: "6. Attendance Report",
  absent_participants: "7. Absent Participant Report",
  event_winners: "8. Event-Wise Winner Report",
  department_pr: "9. Department PR Report",
  final_leaderboard: "10. Final Leaderboard",
  certificate_generation: "11. Certificate Generation Report",
  notification_history: "12. Notification History",
  complete_fest_summary: "13. Complete Fest Summary Report",
};

export interface ReportsRawData {
  events: Array<{ id: string; title: string; category: string | null; status: string; date: string | null }>;
  students: Array<{
    id: string;
    full_name: string;
    email: string | null;
    phone: string | null;
    college_name: string | null;
    department: string;
    course: string | null;
    year_semester: string | null;
    student_identifier: string | null;
    created_at: string;
  }>;
  registrations: Array<{
    id: string;
    registration_code: string | null;
    event_id: string;
    event_title: string;
    student_name: string;
    student_email: string;
    department: string;
    registration_type: string;
    team_name: string;
    team_members_count: number;
    status: string;
    checked_in: boolean;
    checked_in_at: string | null;
    created_at: string;
  }>;
  winners: Array<{
    event_id: string;
    event_title: string;
    student_name: string;
    department: string;
    position: string;
    points_awarded: number;
    is_locked: boolean;
    created_at: string;
  }>;
  certificates: Array<{
    certificate_code: string | null;
    recipient_name: string | null;
    recipient_department: string | null;
    event_title: string;
    certificate_type: string;
    download_count: number;
    verified_count: number;
    created_at: string;
  }>;
  notifications: Array<{
    title: string;
    audience_type: string | null;
    channel: string;
    status: string;
    total_recipients: number;
    delivered_count: number;
    failed_count: number;
    created_at: string;
  }>;
}

export function AdminReportsClient({ data }: { data: ReportsRawData }) {
  const [reportType, setReportType] = React.useState<ReportType>("registration_database");
  const [eventFilter, setEventFilter] = React.useState("all");
  const [deptFilter, setDeptFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [selectedCols, setSelectedCols] = React.useState<string[] | null>(null);

  const filteredRegs = React.useMemo(() => {
    return data.registrations.filter((r) => {
      const d = r.created_at.slice(0, 10);
      if (eventFilter !== "all" && r.event_id !== eventFilter) return false;
      if (deptFilter !== "all" && r.department !== deptFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      return true;
    });
  }, [data.registrations, eventFilter, deptFilter, statusFilter, dateFrom, dateTo]);

  const rawRows: Array<Record<string, string | number>> = React.useMemo(() => {
    switch (reportType) {
      case "student_database":
        return data.students
          .filter((s) => deptFilter === "all" || s.department === deptFilter)
          .map((s) => ({
            Name: s.full_name,
            Email: s.email || "",
            Phone: s.phone || "",
            College: s.college_name || "",
            Department: s.department,
            Course: s.course || "",
            Year: s.year_semester || "",
            StudentID: s.student_identifier || "",
            Joined: s.created_at.slice(0, 10),
          }));

      case "registration_database":
        return filteredRegs.map((r) => ({
          RegID: r.registration_code || "",
          Student: r.student_name,
          Email: r.student_email,
          Department: r.department,
          Event: r.event_title,
          Mode: r.registration_type,
          Team: r.team_name,
          Status: r.status,
          CheckedIn: r.checked_in ? "Yes" : "No",
          Date: r.created_at.slice(0, 10),
        }));

      case "event_registrations": {
        const map = new Map<string, { total: number; present: number; teams: number }>();
        for (const r of filteredRegs) {
          const item = map.get(r.event_title) ?? { total: 0, present: 0, teams: 0 };
          item.total += 1;
          if (r.checked_in) item.present += 1;
          if (r.registration_type === "team") item.teams += 1;
          map.set(r.event_title, item);
        }
        return Array.from(map.entries()).map(([Event, v]) => ({
          Event,
          TotalRegistrations: v.total,
          TeamEntries: v.teams,
          Present: v.present,
          AttendancePct: v.total > 0 ? `${Math.round((v.present / v.total) * 100)}%` : "0%",
        }));
      }

      case "department_registrations": {
        const map = new Map<string, { total: number; present: number }>();
        for (const r of filteredRegs) {
          const item = map.get(r.department) ?? { total: 0, present: 0 };
          item.total += 1;
          if (r.checked_in) item.present += 1;
          map.set(r.department, item);
        }
        return Array.from(map.entries()).map(([Department, v]) => ({
          Department,
          OrganisingDept: isDepartmentTrophyEligible(Department) ? "No" : "Yes",
          TotalRegistrations: v.total,
          Present: v.present,
        }));
      }

      case "team_registrations":
        return filteredRegs
          .filter((r) => r.registration_type === "team")
          .map((r) => ({
            RegID: r.registration_code || "",
            TeamName: r.team_name || "Team",
            Leader: r.student_name,
            Department: r.department,
            Event: r.event_title,
            Members: r.team_members_count,
            Status: r.status,
          }));

      case "attendance_report":
        return filteredRegs
          .filter((r) => r.checked_in)
          .map((r) => ({
            RegID: r.registration_code || "",
            Student: r.student_name,
            Department: r.department,
            Event: r.event_title,
            CheckedInAt: r.checked_in_at ? new Date(r.checked_in_at).toLocaleString() : "Present",
          }));

      case "absent_participants":
        return filteredRegs
          .filter((r) => !r.checked_in && r.status === "approved")
          .map((r) => ({
            RegID: r.registration_code || "",
            Student: r.student_name,
            Email: r.student_email,
            Department: r.department,
            Event: r.event_title,
          }));

      case "event_winners":
        return data.winners
          .filter((w) => (eventFilter === "all" || w.event_id === eventFilter) && (deptFilter === "all" || w.department === deptFilter))
          .map((w) => ({
            Event: w.event_title,
            Winner: w.student_name,
            Department: w.department,
            Position: w.position.toUpperCase(),
            PRPoints: w.points_awarded,
            Locked: w.is_locked ? "Yes" : "Draft",
          }));

      case "department_pr":
      case "final_leaderboard": {
        const prMap = new Map<string, { points: number; wins: number }>();
        for (const w of data.winners) {
          const item = prMap.get(w.department) ?? { points: 0, wins: 0 };
          item.points += w.points_awarded;
          item.wins += 1;
          prMap.set(w.department, item);
        }
        return Array.from(prMap.entries())
          .filter(([dept]) => (reportType === "final_leaderboard" ? isDepartmentTrophyEligible(dept) : true))
          .sort((a, b) => b[1].points - a[1].points)
          .map(([Department, v], idx) => ({
            Rank: idx + 1,
            Department,
            TrophyEligible: isDepartmentTrophyEligible(Department) ? "Eligible" : "Excluded (Organising)",
            PodiumWins: v.wins,
            TotalPRPoints: v.points,
          }));
      }

      case "certificate_generation":
        return data.certificates.map((c) => ({
          CertificateID: c.certificate_code || "",
          Recipient: c.recipient_name || "",
          Department: c.recipient_department || "",
          Event: c.event_title,
          Type: c.certificate_type,
          Downloads: c.download_count,
          Verifications: c.verified_count,
          Issued: c.created_at.slice(0, 10),
        }));

      case "notification_history":
        return data.notifications.map((n) => ({
          Title: n.title,
          Audience: n.audience_type || "all",
          Channel: n.channel,
          Status: n.status,
          Recipients: n.total_recipients,
          Delivered: n.delivered_count,
          Failed: n.failed_count,
          CreatedAt: n.created_at.slice(0, 16).replace("T", " "),
        }));

      case "complete_fest_summary":
        return [
          { Metric: "Total Registered Students", Value: data.students.length },
          { Metric: "Total Active Events", Value: data.events.length },
          { Metric: "Total Registrations (Filtered)", Value: filteredRegs.length },
          { Metric: "Total Checked-In Participants", Value: filteredRegs.filter((r) => r.checked_in).length },
          { Metric: "Total Winners Recorded", Value: data.winners.length },
          { Metric: "Total Certificates Issued", Value: data.certificates.length },
          { Metric: "Total Notification Campaigns", Value: data.notifications.length },
        ];
    }
  }, [reportType, data, filteredRegs, deptFilter, eventFilter]);

  const allColumns = React.useMemo(
    () => (rawRows.length > 0 ? Object.keys(rawRows[0]) : []),
    [rawRows]
  );

  const activeCols = selectedCols && selectedCols.length > 0 ? selectedCols.filter((c) => allColumns.includes(c)) : allColumns;

  const auditDownload = async (format: string) => {
    try {
      await fetch("/api/admin/audit-export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportType,
          format,
          rowCount: rawRows.length,
          filters: { eventFilter, deptFilter, statusFilter, dateFrom, dateTo },
        }),
      });
    } catch {
      // non-blocking
    }
  };

  const downloadCsv = async () => {
    const header = activeCols.join(",");
    const body = rawRows.map((row) =>
      activeCols.map((c) => `"${String(row[c] ?? "").replace(/"/g, '""')}"`).join(",")
    );
    const blob = new Blob(["\uFEFF" + [header, ...body].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `technologia2-${reportType}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    await auditDownload("csv");
  };

  const downloadExcel = async () => {
    const projected = rawRows.map((r) => {
      const obj: Record<string, string | number> = {};
      activeCols.forEach((c) => {
        obj[c] = r[c];
      });
      return obj;
    });

    const wb = XLSX.utils.book_new();
    const wsData = XLSX.utils.json_to_sheet(projected);
    wsData["!cols"] = activeCols.map((c) => ({ wch: Math.max(14, c.length + 4) }));
    XLSX.utils.book_append_sheet(wb, wsData, "Report Data");

    const wsSummary = XLSX.utils.json_to_sheet([
      { Field: "Report", Value: REPORT_LABELS[reportType] },
      { Field: "Generated At", Value: new Date().toLocaleString() },
      { Field: "Records Exported", Value: projected.length },
      { Field: "Event Filter", Value: eventFilter },
      { Field: "Department Filter", Value: deptFilter },
      { Field: "Status Filter", Value: statusFilter },
    ]);
    wsSummary["!cols"] = [{ wch: 24 }, { wch: 44 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

    XLSX.writeFile(wb, `technologia2-${reportType}-${new Date().toISOString().slice(0, 10)}.xlsx`);
    await auditDownload("xlsx");
  };

  const downloadPdf = async () => {
    const doc = new jsPDF({ orientation: activeCols.length > 6 ? "landscape" : "portrait" });
    doc.setFillColor(15, 15, 15);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 28, "F");

    doc.setTextColor(198, 40, 40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("TECHNOLOGIA 2.0  •  AVENGERS: DOOMSDAY EDITION", 14, 11);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text(REPORT_LABELS[reportType], 14, 20);

    doc.setTextColor(80, 80, 90);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `Generated: ${new Date().toLocaleString()}   |   Rows: ${rawRows.length}   |   Filters: Event=${eventFilter}, Dept=${deptFilter}, Status=${statusFilter}`,
      14,
      36
    );

    autoTable(doc, {
      startY: 42,
      head: [activeCols],
      body: rawRows.map((r) => activeCols.map((c) => String(r[c] ?? ""))),
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [198, 40, 40], textColor: [255, 255, 255] },
      didDrawPage: () => {
        const pageCount = doc.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(120);
        doc.text(
          `Page ${doc.getCurrentPageInfo().pageNumber} of ${pageCount}`,
          doc.internal.pageSize.getWidth() - 32,
          doc.internal.pageSize.getHeight() - 8
        );
      },
    });

    doc.save(`technologia2-${reportType}-${new Date().toISOString().slice(0, 10)}.pdf`);
    await auditDownload("pdf");
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#303030] pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C62828]">
            AUDITED DATA EXPORTS
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Reports & Download Centre
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Generate real filtered reports in Excel (.xlsx), CSV (.csv), and branded PDF (.pdf).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={downloadExcel} disabled={rawRows.length === 0}>
            <FileSpreadsheet className="h-4 w-4" /> Excel (.xlsx)
          </Button>
          <Button size="sm" variant="outline" onClick={downloadCsv} disabled={rawRows.length === 0}>
            <Download className="h-4 w-4" /> CSV (.csv)
          </Button>
          <Button size="sm" variant="outline" onClick={downloadPdf} disabled={rawRows.length === 0}>
            <FileText className="h-4 w-4" /> PDF (.pdf)
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-[#303030] bg-[#151515] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="md:col-span-2">
            <label className="text-[11px] font-semibold uppercase text-[#A1A1AA] block mb-1">
              Report Type
            </label>
            <Select value={reportType} onChange={(e) => { setReportType(e.target.value as ReportType); setSelectedCols(null); }}>
              {Object.entries(REPORT_LABELS).map(([k, label]) => (
                <option key={k} value={k}>{label}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase text-[#A1A1AA] block mb-1">Event</label>
            <Select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
              <option value="all">All Events</option>
              {data.events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase text-[#A1A1AA] block mb-1">Department</label>
            <Select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
              <option value="all">All Departments</option>
              {["CS", "IT", "DS", "EXTC", "MECH", "CIVIL", "OTHER"].map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase text-[#A1A1AA] block mb-1">Status</label>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="text-[11px] font-semibold uppercase text-[#A1A1AA] block mb-1">From</label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase text-[#A1A1AA] block mb-1">To</label>
              <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Column Picker */}
        {allColumns.length > 0 && (
          <div className="border-t border-[#303030] pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#A1A1AA] mb-2">
              Columns to Include ({activeCols.length}/{allColumns.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {allColumns.map((col) => {
                const checked = activeCols.includes(col);
                return (
                  <label
                    key={col}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs cursor-pointer ${
                      checked
                        ? "border-[#C62828]/60 bg-[#C62828]/15 text-white"
                        : "border-[#303030] bg-[#1D1D1D] text-[#A1A1AA]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const base = selectedCols ?? allColumns;
                        if (e.target.checked) setSelectedCols([...base, col]);
                        else setSelectedCols(base.filter((c) => c !== col));
                      }}
                    />
                    {col}
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Live Preview Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Table className="h-4 w-4 text-[#C62828]" /> Data Preview
          </h2>
          <Badge variant="outline">{rawRows.length} rows matching filters</Badge>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#303030] bg-[#1D1D1D]">
          {rawRows.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#A1A1AA]">
              No matching database records for the selected report & filters.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#303030] bg-[#151515] text-[11px] uppercase text-[#A1A1AA]">
                <tr>
                  {activeCols.map((col) => (
                    <th key={col} className="px-4 py-3 whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#303030]">
                {rawRows.slice(0, 50).map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.02]">
                    {activeCols.map((col) => (
                      <td key={col} className="px-4 py-2.5 text-zinc-200 whitespace-nowrap">
                        {String(row[col] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
