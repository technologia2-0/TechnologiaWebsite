"use client";

import * as React from "react";
import { Send, Eye, RefreshCw, BellRing } from "lucide-react";
import {
  createNotificationCampaignAction,
  retryFailedNotificationAction,
} from "@/app/admin/notifications/actions";
import type { NotificationRecord } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorBanner } from "@/components/ui/EmptyState";

interface AdminNotificationsClientProps {
  campaigns: NotificationRecord[];
  events: Array<{ id: string; title: string }>;
  students: Array<{ id: string; full_name: string; email: string | null }>;
  canPublish: boolean;
}

export function AdminNotificationsClient({
  campaigns,
  events,
  students,
  canPublish,
}: AdminNotificationsClientProps) {
  const [title, setTitle] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [type, setType] = React.useState<"info" | "urgent" | "success">("info");
  const [audienceType, setAudienceType] = React.useState<
    "all" | "department" | "event" | "individual"
  >("all");
  const [audienceValue, setAudienceValue] = React.useState("CS");
  const [channel, setChannel] = React.useState<"in_app" | "email" | "both">("in_app");
  const [mode, setMode] = React.useState<"send_now" | "schedule" | "draft">("send_now");
  const [scheduledFor, setScheduledFor] = React.useState("");
  const [showPreview, setShowPreview] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const executeSubmit = async () => {
    setBusy(true);
    setError(null);
    setFeedback(null);

    const res = await createNotificationCampaignAction({
      title,
      message,
      type,
      audience_type: audienceType,
      audience_value: audienceType === "all" ? undefined : audienceValue,
      channel,
      mode,
      scheduled_for: scheduledFor || undefined,
    });

    setBusy(false);
    setConfirmOpen(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setFeedback(
      mode === "send_now"
        ? `Dispatched to ${res.totalRecipients} recipient(s) — Delivered: ${res.delivered}, Failed: ${res.failed}.`
        : mode === "schedule"
        ? "Notification scheduled."
        : "Draft saved."
    );
    setTitle("");
    setMessage("");
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "send_now" && (audienceType === "all" || type === "urgent")) {
      setConfirmOpen(true);
    } else {
      executeSubmit();
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#26372C] pb-6">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-black text-white">
          Notification Centre
        </h1>
        <p className="text-sm text-[#A3ADA5]">
          Broadcast targeted alerts across all students, departments (CS/IT/DS), events, or individuals.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleFormSubmit}
          className="lg:col-span-6 rounded-2xl border border-[#26372C] bg-[#101B14] p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <BellRing className="h-5 w-5 text-[#00C853]" /> Compose Notification
          </h2>

          {error && <ErrorBanner message={error} />}
          {feedback && (
            <div className="rounded-xl border border-emerald-600/50 bg-emerald-950/30 p-3 text-xs text-emerald-200">
              {feedback}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A3ADA5]">Title *</label>
            <Input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Venue update for Quantum Keys" />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A3ADA5]">Message *</label>
            <Textarea required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write clear instructions for participants..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#A3ADA5]">Priority Type</label>
              <Select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
                <option value="info">Info / Reminder</option>
                <option value="urgent">Urgent Alert</option>
                <option value="success">Result / Confirmation</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#A3ADA5]">Channel</label>
              <Select value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)}>
                <option value="in_app">In-App Dashboard</option>
                <option value="email">Email Only</option>
                <option value="both">In-App + Email</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#A3ADA5]">Target Audience</label>
              <Select
                value={audienceType}
                onChange={(e) => {
                  const val = e.target.value as typeof audienceType;
                  setAudienceType(val);
                  if (val === "department") setAudienceValue("CS");
                  else if (val === "event") setAudienceValue(events[0]?.id ?? "");
                  else if (val === "individual") setAudienceValue(students[0]?.id ?? "");
                }}
              >
                <option value="all">All Registered Students</option>
                <option value="department">Specific Department</option>
                <option value="event">Specific Event Participants</option>
                <option value="individual">Individual Student</option>
              </Select>
            </div>

            {audienceType === "department" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A3ADA5]">Department</label>
                <Select value={audienceValue} onChange={(e) => setAudienceValue(e.target.value)}>
                  <option value="CS">CS Students</option>
                  <option value="IT">IT Students</option>
                  <option value="DS">DS Students</option>
                  <option value="EXTC">EXTC</option>
                  <option value="MECH">MECH</option>
                </Select>
              </div>
            )}

            {audienceType === "event" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A3ADA5]">Event</label>
                <Select value={audienceValue} onChange={(e) => setAudienceValue(e.target.value)}>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>{ev.title}</option>
                  ))}
                </Select>
              </div>
            )}

            {audienceType === "individual" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A3ADA5]">Student</label>
                <Select value={audienceValue} onChange={(e) => setAudienceValue(e.target.value)}>
                  {students.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.full_name} ({st.email || "no email"})
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#A3ADA5]">Dispatch Mode</label>
              <Select value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
                {canPublish && <option value="send_now">Send Immediately</option>}
                <option value="schedule">Schedule Later</option>
                <option value="draft">Save as Draft</option>
              </Select>
            </div>
            {mode === "schedule" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#A3ADA5]">Schedule Time</label>
                <Input
                  type="datetime-local"
                  required
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                />
              </div>
            )}
          </div>

          {showPreview && (
            <div className="rounded-xl border border-[#00C853]/50 bg-[#0A120D] p-4 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#00C853]">
                Preview • {type.toUpperCase()} • {channel}
              </p>
              <p className="text-sm font-bold text-white">{title || "Untitled Alert"}</p>
              <p className="text-xs text-[#A3ADA5]">{message || "Message preview..."}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowPreview((v) => !v)}>
              <Eye className="h-4 w-4" /> {showPreview ? "Hide Preview" : "Preview"}
            </Button>
            <Button type="submit" disabled={busy}>
              <Send className="h-4 w-4" />
              {busy ? "Processing..." : mode === "send_now" ? "Dispatch Campaign" : mode === "schedule" ? "Schedule" : "Save Draft"}
            </Button>
          </div>
        </form>

        {/* History & Delivery Tracking */}
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Notification History & Delivery Status</h2>
          <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
            {campaigns.map((c) => (
              <div key={c.id} className="rounded-2xl border border-[#26372C] bg-[#101B14] p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        c.status === "sent"
                          ? "success"
                          : c.status === "failed"
                          ? "danger"
                          : c.status === "partial"
                          ? "warning"
                          : "outline"
                      }
                      className="uppercase"
                    >
                      {c.status}
                    </Badge>
                    <Badge variant="outline">{c.audience_type || "all"}</Badge>
                    <Badge variant="outline">{c.channel}</Badge>
                  </div>
                  <span className="text-[11px] text-[#6E7A72]">
                    {new Date(c.created_at).toLocaleString()}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white">{c.title}</h3>
                <p className="text-xs text-[#A3ADA5] line-clamp-2">{c.message}</p>

                <div className="flex items-center justify-between border-t border-[#26372C] pt-2 text-[11px] text-zinc-300">
                  <span>
                    Recipients: <strong>{c.total_recipients}</strong> • Delivered:{" "}
                    <strong className="text-emerald-400">{c.delivered_count}</strong> • Failed:{" "}
                    <strong className="text-amber-400">{c.failed_count}</strong>
                  </span>
                  {c.failed_count > 0 && canPublish && (
                    <button
                      type="button"
                      onClick={() => retryFailedNotificationAction(c.id)}
                      className="inline-flex items-center gap-1 text-[#00C853] hover:text-amber-300 font-semibold cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" /> Retry Failed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={executeSubmit}
        loading={busy}
        title="Confirm Mass / Urgent Broadcast"
        description={`You are about to dispatch "${title}" immediately (${audienceType} audience via ${channel}). Proceed?`}
        confirmLabel="Confirm & Send"
      />
    </div>
  );
}
