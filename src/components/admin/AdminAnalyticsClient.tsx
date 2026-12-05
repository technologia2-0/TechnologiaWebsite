"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { RefreshCw, Download, Printer, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { isDepartmentTrophyEligible } from "@/lib/constants";

export interface AnalyticsDataset {
  events: Array<{ id: string; title: string; status: string }>;
  registrations: Array<{
    id: string;
    event_id: string;
    event_title: string;
    department: string;
    registration_type: string;
    status: string;
    checked_in: boolean;
    checked_in_at: string | null;
    created_at: string;
  }>;
  results: Array<{
    event_id: string;
    event_title: string;
    department: string;
    position: string;
    points_awarded: number;
    student_name: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    status: string;
    total_recipients: number;
    delivered_count: number;
    failed_count: number;
    created_at: string;
  }>;
  recipientStats: { read: number; unread: number };
  certificates: Array<{
    id: string;
    certificate_type: string;
    download_count: number;
    verified_count: number;
  }>;
}

const CHART_COLORS = ["#00A859", "#B8C0C8", "#059669", "#687078", "#3B4249", "#10B981", "#F59E0B"];

export function AdminAnalyticsClient({ data }: { data: AnalyticsDataset }) {
  const router = useRouter();
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [eventFilter, setEventFilter] = React.useState("all");
  const [deptFilter, setDeptFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [attendanceFilter, setAttendanceFilter] = React.useState("all");
  const [activeTab, setActiveTab] = React.useState<
    "registrations" | "attendance" | "events" | "departments" | "notifications" | "certificates"
  >("registrations");

  const filteredRegs = React.useMemo(() => {
    return data.registrations.filter((r) => {
      const d = r.created_at.slice(0, 10);
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      if (eventFilter !== "all" && r.event_id !== eventFilter) return false;
      if (deptFilter !== "all" && r.department !== deptFilter) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (attendanceFilter === "present" && !r.checked_in) return false;
      if (attendanceFilter === "absent" && r.checked_in) return false;
      return true;
    });
  }, [data.registrations, dateFrom, dateTo, eventFilter, deptFilter, statusFilter, attendanceFilter]);

  const clearFilters = () => {
    setDateFrom("");
    setDateTo("");
    setEventFilter("all");
    setDeptFilter("all");
    setStatusFilter("all");
    setAttendanceFilter("all");
  };

  // Aggregations
  const byEventMap = new Map<
    string,
    { name: string; total: number; individual: number; team: number; present: number }
  >();
  const byDeptMap = new Map<string, { name: string; total: number; present: number; pr: number }>();
  const byDayMap = new Map<string, number>();
  const byStatusMap = new Map<string, number>();
  const checkInHourMap = new Map<string, number>();

  for (const r of filteredRegs) {
    const ev = byEventMap.get(r.event_title) ?? {
      name: r.event_title,
      total: 0,
      individual: 0,
      team: 0,
      present: 0,
    };
    ev.total += 1;
    if (r.registration_type === "team") ev.team += 1;
    else ev.individual += 1;
    if (r.checked_in) ev.present += 1;
    byEventMap.set(r.event_title, ev);

    const dp = byDeptMap.get(r.department) ?? { name: r.department, total: 0, present: 0, pr: 0 };
    dp.total += 1;
    if (r.checked_in) dp.present += 1;
    byDeptMap.set(r.department, dp);

    const day = r.created_at.slice(0, 10);
    byDayMap.set(day, (byDayMap.get(day) ?? 0) + 1);

    byStatusMap.set(r.status, (byStatusMap.get(r.status) ?? 0) + 1);

    if (r.checked_in && r.checked_in_at) {
      const hour = r.checked_in_at.slice(0, 13) + ":00";
      checkInHourMap.set(hour, (checkInHourMap.get(hour) ?? 0) + 1);
    }
  }

  for (const res of data.results) {
    if (deptFilter !== "all" && res.department !== deptFilter) continue;
    const dp = byDeptMap.get(res.department) ?? { name: res.department, total: 0, present: 0, pr: 0 };
    dp.pr += res.points_awarded;
    byDeptMap.set(res.department, dp);
  }

  const eventChartData = Array.from(byEventMap.values()).sort((a, b) => b.total - a.total);
  const deptChartData = Array.from(byDeptMap.values()).sort((a, b) => b.total - a.total);
  const trendChartData = Array.from(byDayMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, registrations: count }));
  const statusChartData = Array.from(byStatusMap.entries()).map(([name, value]) => ({ name, value }));
  const checkInTrendData = Array.from(checkInHourMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([time, checkIns]) => ({ time, checkIns }));

  const totalRegs = filteredRegs.length;
  const totalPresent = filteredRegs.filter((r) => r.checked_in).length;
  const totalAbsent = totalRegs - totalPresent;
  const attendancePct = totalRegs > 0 ? Math.round((totalPresent / totalRegs) * 100) : 0;

  const presentAbsentData = [
    { name: "Present", value: totalPresent },
    { name: "Absent", value: totalAbsent },
  ];

  // Export filtered analytics dataset as CSV
  const exportFilteredDataset = () => {
    const headers = ["Registration ID", "Event", "Department", "Type", "Status", "Checked In", "Date"];
    const lines = [
      headers.join(","),
      ...filteredRegs.map((r) =>
        [
          r.id,
          r.event_title,
          r.department,
          r.registration_type,
          r.status,
          r.checked_in ? "Present" : "Absent",
          r.created_at,
        ]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `technologia-analytics-filtered-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download active chart container SVG if present
  const downloadChartSvg = () => {
    const svg = document.querySelector("#analytics-charts-area svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `technologia-chart-${activeTab}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Certificate stats
  const certTotals = {
    total: data.certificates.length,
    participation: data.certificates.filter((c) => c.certificate_type === "participation").length,
    winner: data.certificates.filter((c) => c.certificate_type === "winner").length,
    downloads: data.certificates.reduce((s, c) => s + c.download_count, 0),
    verifications: data.certificates.reduce((s, c) => s + c.verified_count, 0),
  };

  // Notification stats
  const notifTotals = {
    created: data.notifications.length,
    sent: data.notifications.filter((n) => n.status === "sent" || n.status === "partial").length,
    delivered: data.notifications.reduce((s, n) => s + n.delivered_count, 0),
    failed: data.notifications.reduce((s, n) => s + n.failed_count, 0),
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#23272B] pb-6 no-print">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00A859]">
            INTELLIGENCE CENTRE • REAL DATABASE RECORDS
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Interactive Analytics
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => router.refresh()}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
          </Button>
          <Button size="sm" variant="outline" onClick={downloadChartSvg}>
            <Download className="h-3.5 w-3.5" /> Download Chart
          </Button>
          <Button size="sm" variant="outline" onClick={exportFilteredDataset}>
            <Download className="h-3.5 w-3.5" /> Export Filtered CSV
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Print Report
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 rounded-2xl border border-[#23272B] bg-[#0E1012] p-4 no-print">
        <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} title="From date" />
        <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} title="To date" />
        <Select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
          <option value="all">All Events</option>
          {data.events.map((ev) => (
            <option key={ev.id} value={ev.id}>{ev.title}</option>
          ))}
        </Select>
        <Select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          <option value="all">All Departments</option>
          {["CS", "IT", "DS", "EXTC", "MECH", "CIVIL", "OTHER"].map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Reg Status</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
          <option value="cancelled">Cancelled</option>
        </Select>
        <div className="flex gap-2">
          <Select value={attendanceFilter} onChange={(e) => setAttendanceFilter(e.target.value)}>
            <option value="all">All Attendance</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
          </Select>
          <Button size="icon" variant="outline" onClick={clearFilters} title="Clear filters">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2 no-print">
        {(
          [
            ["registrations", "A. Registrations"],
            ["attendance", "B. Attendance"],
            ["events", "C. Event Performance"],
            ["departments", "D. Departments"],
            ["notifications", "E. Notifications"],
            ["certificates", "F. Certificates"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === key
                ? "border-[#00A859] bg-[#00A859]/20 text-white"
                : "border-[#23272B] bg-[#0E1012] text-[#9BA3AB] hover:text-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div id="analytics-charts-area" className="space-y-6">
        {activeTab === "registrations" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Filtered Registrations" value={totalRegs} />
              <StatCard label="Individual Entries" value={filteredRegs.filter((r) => r.registration_type !== "team").length} />
              <StatCard label="Team Entries" value={filteredRegs.filter((r) => r.registration_type === "team").length} />
              <StatCard label="Top Event" value={eventChartData[0]?.name || "—"} small />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartPanel title="Registrations by Event">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={eventChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#23272B" />
                    <XAxis dataKey="name" stroke="#9BA3AB" fontSize={11} />
                    <YAxis stroke="#9BA3AB" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Bar dataKey="total" fill="#00A859" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Registrations by Department">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={deptChartData} dataKey="total" nameKey="name" innerRadius={55} outerRadius={95} label>
                      {deptChartData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Daily Registration Trend">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={trendChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#23272B" />
                    <XAxis dataKey="date" stroke="#9BA3AB" fontSize={11} />
                    <YAxis stroke="#9BA3AB" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Line type="monotone" dataKey="registrations" stroke="#00A859" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Individual vs Team Registrations (Stacked)">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={eventChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#23272B" />
                    <XAxis dataKey="name" stroke="#9BA3AB" fontSize={11} />
                    <YAxis stroke="#9BA3AB" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Legend />
                    <Bar dataKey="individual" stackId="a" fill="#B8C0C8" />
                    <Bar dataKey="team" stackId="a" fill="#00A859" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>
            </div>

            <ChartPanel title="Registration Status Distribution">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={statusChartData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} label>
                    {statusChartData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartPanel>
          </>
        )}

        {activeTab === "attendance" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Registered" value={totalRegs} />
              <StatCard label="Checked In" value={totalPresent} />
              <StatCard label="Absent" value={totalAbsent} />
              <StatCard label="Attendance Rate" value={`${attendancePct}%`} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartPanel title="Attendance by Event">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={eventChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#23272B" />
                    <XAxis dataKey="name" stroke="#9BA3AB" fontSize={11} />
                    <YAxis stroke="#9BA3AB" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Legend />
                    <Bar dataKey="total" name="Registered" fill="#52695B" />
                    <Bar dataKey="present" name="Checked In" fill="#00A859" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Present vs Absent">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={presentAbsentData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} label>
                      <Cell fill="#00A859" />
                      <Cell fill="#52695B" />
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Check-Ins Over Time">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={checkInTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#23272B" />
                    <XAxis dataKey="time" stroke="#9BA3AB" fontSize={11} />
                    <YAxis stroke="#9BA3AB" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Line type="monotone" dataKey="checkIns" stroke="#00A859" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Department-Wise Attendance">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={deptChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#23272B" />
                    <XAxis dataKey="name" stroke="#9BA3AB" fontSize={11} />
                    <YAxis stroke="#9BA3AB" fontSize={11} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#0E1012", borderColor: "#23272B", color: "#F5F7F5" }} />
                    <Bar dataKey="present" fill="#00A859" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>
            </div>
          </>
        )}

        {activeTab === "events" && (
          <div className="overflow-x-auto rounded-2xl border border-[#23272B] bg-[#131619]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#23272B] bg-[#0E1012] text-[11px] uppercase text-[#9BA3AB]">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registrations</th>
                  <th className="px-4 py-3">Checked In</th>
                  <th className="px-4 py-3">Attendance %</th>
                  <th className="px-4 py-3">Winners Recorded</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#23272B]">
                {data.events.map((ev) => {
                  const row = byEventMap.get(ev.title);
                  const regN = row?.total ?? 0;
                  const attN = row?.present ?? 0;
                  const attRate = regN > 0 ? Math.round((attN / regN) * 100) : 0;
                  const winnersCount = data.results.filter((r) => r.event_id === ev.id).length;
                  return (
                    <tr key={ev.id}>
                      <td className="px-4 py-3 font-bold text-white">{ev.title}</td>
                      <td className="px-4 py-3 capitalize text-zinc-300">{ev.status.replace(/_/g, " ")}</td>
                      <td className="px-4 py-3 font-mono text-white">{regN}</td>
                      <td className="px-4 py-3 font-mono text-zinc-300">{attN}</td>
                      <td className="px-4 py-3 font-mono text-[#00A859]">{attRate}%</td>
                      <td className="px-4 py-3 font-mono text-zinc-300">{winnersCount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "departments" && (
          <div className="space-y-6">
            <div className="overflow-x-auto rounded-2xl border border-[#23272B] bg-[#131619]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#23272B] bg-[#0E1012] text-[11px] uppercase text-[#9BA3AB]">
                  <tr>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Classification</th>
                    <th className="px-4 py-3">Registrations</th>
                    <th className="px-4 py-3">Attendance</th>
                    <th className="px-4 py-3">PR Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#23272B]">
                  {deptChartData.map((d) => {
                    const eligible = isDepartmentTrophyEligible(d.name);
                    return (
                      <tr key={d.name}>
                        <td className="px-4 py-3 font-bold text-white">{d.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant={eligible ? "success" : "emerald"}>
                            {eligible ? "Trophy Eligible" : "Organising (Excluded from Trophy)"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-white">{d.total}</td>
                        <td className="px-4 py-3 font-mono text-zinc-300">{d.present}</td>
                        <td className="px-4 py-3 font-mono font-bold text-[#00A859]">{d.pr}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
              <StatCard label="Created" value={notifTotals.created} />
              <StatCard label="Sent" value={notifTotals.sent} />
              <StatCard label="Delivered" value={notifTotals.delivered} />
              <StatCard label="Failed" value={notifTotals.failed} />
              <StatCard label="Read (In-App)" value={data.recipientStats.read} />
              <StatCard label="Unread (In-App)" value={data.recipientStats.unread} />
            </div>
          </div>
        )}

        {activeTab === "certificates" && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard label="Total Generated" value={certTotals.total} />
            <StatCard label="Participation" value={certTotals.participation} />
            <StatCard label="Winner" value={certTotals.winner} />
            <StatCard label="Downloads" value={certTotals.downloads} />
            <StatCard label="QR Verifications" value={certTotals.verifications} />
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, small }: { label: string; value: string | number; small?: boolean }) {
  return (
    <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-4">
      <p className="text-xs font-semibold text-[#9BA3AB]">{label}</p>
      <p className={`mt-2 font-mono font-black text-white ${small ? "text-base truncate" : "text-2xl"}`}>
        {value}
      </p>
    </div>
  );
}

function ChartPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#23272B] bg-[#131619] p-5 space-y-4">
      <h3 className="text-sm font-bold text-white">{title}</h3>
      {children}
    </div>
  );
}
