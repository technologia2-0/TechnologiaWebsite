"use client";

import * as React from "react";
import { Plus, Trash2, Edit3 } from "lucide-react";
import { upsertScheduleAction, deleteScheduleAction } from "@/app/admin/schedule/actions";
import type { ScheduleRecord } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ErrorBanner } from "@/components/ui/EmptyState";

export function AdminScheduleClient({
  schedules,
  events,
}: {
  schedules: ScheduleRecord[];
  events: Array<{ id: string; title: string }>;
}) {
  const [editId, setEditId] = React.useState<string | null>(null);
  const [eventId, setEventId] = React.useState(events[0]?.id ?? "");
  const [title, setTitle] = React.useState("");
  const [dayNumber, setDayNumber] = React.useState(1);
  const [date, setDate] = React.useState("2026-12-14");
  const [startTime, setStartTime] = React.useState("10:30");
  const [endTime, setEndTime] = React.useState("12:30");
  const [venue, setVenue] = React.useState("");
  const [coordinatorName, setCoordinatorName] = React.useState("");
  const [status, setStatus] = React.useState("scheduled");
  const [notify, setNotify] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadForEdit = (s: ScheduleRecord) => {
    setEditId(s.id);
    setEventId(s.event_id || "");
    setTitle(s.title);
    setDayNumber(s.day_number);
    setDate(s.schedule_date);
    setStartTime(s.start_time);
    setEndTime(s.end_time || "");
    setVenue(s.venue);
    setCoordinatorName(s.coordinator_name || "");
    setStatus(s.status);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await upsertScheduleAction({
      id: editId || undefined,
      event_id: eventId || null,
      title,
      day_number: dayNumber,
      schedule_date: date,
      start_time: startTime,
      end_time: endTime,
      venue,
      coordinator_name: coordinatorName,
      status,
      notify_participants: notify,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      setEditId(null);
      setTitle("");
      setVenue("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Schedule Management
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Central timetable synced to /schedule and /dashboard/schedule, with automatic participant alerts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-white">
            {editId ? "Edit Schedule Slot" : "Add Schedule Slot"}
          </h2>
          {error && <ErrorBanner message={error} />}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A3ADA5]">Linked Event</label>
            <Select
              value={eventId}
              onChange={(e) => {
                setEventId(e.target.value);
                const found = events.find((ev) => ev.id === e.target.value);
                if (found && !title) setTitle(found.title);
              }}
            >
              <option value="">General Fest Slot</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>{ev.title}</option>
              ))}
            </Select>
          </div>

          <Input required placeholder="Slot Title *" value={title} onChange={(e) => setTitle(e.target.value)} />

          <div className="grid grid-cols-2 gap-3">
            <Select value={String(dayNumber)} onChange={(e) => setDayNumber(Number(e.target.value))}>
              <option value="1">Day 1 (14 Dec)</option>
              <option value="2">Day 2 (15 Dec)</option>
              <option value="3">Day 3 (16 Dec)</option>
            </Select>
            <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input required placeholder="Start (10:30)" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            <Input placeholder="End (12:30)" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>

          <Input required placeholder="Venue *" value={venue} onChange={(e) => setVenue(e.target.value)} />
          <Input placeholder="Coordinator Name" value={coordinatorName} onChange={(e) => setCoordinatorName(e.target.value)} />

          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="scheduled">Scheduled</option>
            <option value="live">Live</option>
            <option value="delayed">Delayed</option>
            <option value="completed">Completed</option>
          </Select>

          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
            Notify registered participants on update
          </label>

          <div className="flex gap-2">
            {editId && (
              <Button type="button" variant="outline" onClick={() => setEditId(null)}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={busy} className="flex-1">
              <Plus className="h-4 w-4" /> {busy ? "Saving..." : editId ? "Update Slot" : "Save Slot"}
            </Button>
          </div>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-lg font-bold text-white">Published Slots ({schedules.length})</h2>
          {schedules.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[#26372C] bg-[#101B14] p-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="emerald">Day {s.day_number}</Badge>
                  <span className="font-mono text-zinc-300">
                    {s.schedule_date} • {s.start_time}{s.end_time ? `–${s.end_time}` : ""}
                  </span>
                  <Badge variant="outline" className="capitalize">{s.status}</Badge>
                </div>
                <p className="text-sm font-bold text-white">{s.title}</p>
                <p className="text-[#A3ADA5]">{s.venue} {s.coordinator_name ? `• ${s.coordinator_name}` : ""}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => loadForEdit(s)} className="text-zinc-300 hover:text-white">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => deleteScheduleAction(s.id)} className="text-amber-400 hover:text-amber-200">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
