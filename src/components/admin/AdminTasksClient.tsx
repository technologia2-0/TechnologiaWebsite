"use client";

import * as React from "react";
import { Plus, AlertTriangle, MessageSquare } from "lucide-react";
import {
  createTaskAction,
  updateTaskStatusAction,
  addTaskCommentAction,
} from "@/app/admin/tasks/actions";
import type { TaskRecord } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ErrorBanner } from "@/components/ui/EmptyState";

export function AdminTasksClient({
  tasks,
  staffList,
  events,
}: {
  tasks: TaskRecord[];
  staffList: Array<{ id: string; full_name: string }>;
  events: Array<{ id: string; title: string }>;
}) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [assignedTo, setAssignedTo] = React.useState("");
  const [eventId, setEventId] = React.useState("");
  const [priority, setPriority] = React.useState<"low" | "medium" | "high" | "critical">("medium");
  const [dueDate, setDueDate] = React.useState("");
  const [commentMap, setCommentMap] = React.useState<Record<string, string>>({});
  const [filterOverdue, setFilterOverdue] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const [now] = React.useState(() => Date.now());
  const isOverdue = (t: TaskRecord) =>
    t.status !== "completed" && !!t.due_date && new Date(t.due_date).getTime() < now;

  const visibleTasks = filterOverdue ? tasks.filter(isOverdue) : tasks;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const staffObj = staffList.find((s) => s.id === assignedTo);
    const res = await createTaskAction({
      title,
      description,
      assigned_to: assignedTo || null,
      assigned_to_name: staffObj?.full_name,
      event_id: eventId || null,
      priority,
      due_date: dueDate || undefined,
    });
    setBusy(false);
    if (res.error) setError(res.error);
    else {
      setTitle("");
      setDescription("");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#26372C] pb-6">
        <div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
            Internal Task Management
          </h1>
          <p className="text-sm text-[#A3ADA5]">
            Assign fest checklists, track overdue operational deliverables, and collaborate via comments.
          </p>
        </div>
        <Button
          variant={filterOverdue ? "default" : "outline"}
          size="sm"
          onClick={() => setFilterOverdue((v) => !v)}
        >
          <AlertTriangle className="h-4 w-4" />
          Overdue ({tasks.filter(isOverdue).length})
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-4 rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-3 h-fit">
          <h2 className="text-lg font-bold text-white">Create Task</h2>
          {error && <ErrorBanner message={error} />}
          <Input required placeholder="Task Title *" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea rows={3} placeholder="Details..." value={description} onChange={(e) => setDescription(e.target.value)} />
          <Select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            <option value="">Assign Staff Member</option>
            {staffList.map((s) => (
              <option key={s.id} value={s.id}>{s.full_name}</option>
            ))}
          </Select>
          <Select value={eventId} onChange={(e) => setEventId(e.target.value)}>
            <option value="">General Operations</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.title}</option>
            ))}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Select value={priority} onChange={(e) => setPriority(e.target.value as typeof priority)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </Select>
            <Input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <Button type="submit" disabled={busy} className="w-full">
            <Plus className="h-4 w-4" /> Create Task
          </Button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          {visibleTasks.map((t) => {
            const overdue = isOverdue(t);
            return (
              <div
                key={t.id}
                className={`rounded-2xl border p-5 space-y-3 ${
                  overdue ? "border-[#00C853] bg-[#101B14]" : "border-[#26372C] bg-[#101B14]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        t.priority === "critical" || t.priority === "high" ? "emerald" : "outline"
                      }
                      className="uppercase"
                    >
                      {t.priority}
                    </Badge>
                    {overdue && <Badge variant="danger">Overdue</Badge>}
                    {t.assigned_to_name && (
                      <span className="text-xs text-[#A3ADA5]">Assigned: {t.assigned_to_name}</span>
                    )}
                  </div>
                  <Select
                    value={t.status}
                    onChange={(e) =>
                      updateTaskStatusAction(t.id, e.target.value as TaskRecord["status"])
                    }
                    className="w-36 h-8 text-xs"
                  >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">In Review</option>
                    <option value="completed">Completed</option>
                  </Select>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{t.title}</h3>
                  {t.description && <p className="mt-1 text-xs text-[#A3ADA5]">{t.description}</p>}
                  {t.due_date && (
                    <p className="mt-1 text-[11px] text-zinc-400">
                      Deadline: {new Date(t.due_date).toLocaleString()}
                    </p>
                  )}
                </div>

                {/* Comments */}
                <div className="border-t border-[#26372C] pt-3 space-y-2">
                  {(t.comments ?? []).map((c, idx) => (
                    <div key={idx} className="text-xs text-zinc-300 bg-[#0A120D] rounded-lg px-3 py-1.5">
                      <strong className="text-white">{c.author}:</strong> {c.text}
                    </div>
                  ))}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const val = commentMap[t.id] || "";
                      if (!val.trim()) return;
                      await addTaskCommentAction(t.id, val);
                      setCommentMap((p) => ({ ...p, [t.id]: "" }));
                    }}
                    className="flex gap-2"
                  >
                    <Input
                      placeholder="Add progress comment..."
                      value={commentMap[t.id] || ""}
                      onChange={(e) => setCommentMap((p) => ({ ...p, [t.id]: e.target.value }))}
                      className="h-8 text-xs"
                    />
                    <Button type="submit" size="sm" variant="outline">
                      <MessageSquare className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
