"use client";

import * as React from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitHelpdeskTicketAction } from "@/app/contact/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ui/EmptyState";
import { DEPARTMENT_OPTIONS } from "@/lib/constants";

interface HelpdeskFormProps {
  defaultName?: string;
  defaultEmail?: string;
  events?: Array<{ id: string; title: string }>;
}

export function HelpdeskForm({ defaultName = "", defaultEmail = "", events = [] }: HelpdeskFormProps) {
  const [state, formAction, isPending] = React.useActionState(submitHelpdeskTicketAction, {
    error: null,
    ticketCode: null,
  });

  if (state?.ticketCode) {
    return (
      <div className="rounded-2xl border border-emerald-600/60 bg-emerald-950/20 p-6 space-y-3 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
        <h3 className="text-lg font-bold text-white">Helpdesk Ticket Submitted</h3>
        <p className="text-sm text-emerald-200">
          Your reference code is{" "}
          <span className="font-mono font-bold text-white">{state.ticketCode}</span>. Our
          organising team will review and respond shortly.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && <ErrorBanner message={state.error} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Your Name *
          </label>
          <Input name="requester_name" defaultValue={defaultName} required placeholder="Full name" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Email Address *
          </label>
          <Input
            name="requester_email"
            type="email"
            defaultValue={defaultEmail}
            required
            placeholder="you@college.edu"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Department
          </label>
          <Select name="department" defaultValue="">
            <option value="">Select department</option>
            {DEPARTMENT_OPTIONS.map((d) => (
              <option key={d.code} value={d.code}>
                {d.code}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Category
          </label>
          <Select name="category" defaultValue="registration">
            <option value="registration">Registration Issue</option>
            <option value="team">Team / Members</option>
            <option value="schedule">Schedule / Venue</option>
            <option value="certificate">Certificates</option>
            <option value="sponsorship">Sponsorship Inquiry</option>
            <option value="general">General Question</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Related Event
          </label>
          <Select name="event_id" defaultValue="">
            <option value="">None / General</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Subject *
        </label>
        <Input name="subject" required placeholder="Brief summary of your query" />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          Description *
        </label>
        <Textarea
          name="description"
          required
          placeholder="Include your registration ID or event details if applicable..."
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        <Send className="h-4 w-4" />
        {isPending ? "Submitting..." : "Submit Helpdesk Ticket"}
      </Button>
    </form>
  );
}
