"use client";

import * as React from "react";
import { CheckCircle2, Save } from "lucide-react";
import type { Profile } from "@/types/database";
import { updateStudentProfileAction } from "@/app/dashboard/profile/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ui/EmptyState";
import { DEPARTMENT_OPTIONS } from "@/lib/constants";

export function ProfileFormClient({ profile, email }: { profile: Profile | null; email: string }) {
  const [state, formAction, isPending] = React.useActionState(updateStudentProfileAction, {
    error: null,
    success: null,
  });

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && <ErrorBanner message={state.error} />}
      {state?.success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-600/50 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{state.success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            Full Name *
          </label>
          <Input name="full_name" defaultValue={profile?.full_name ?? ""} required />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            Email (Verified)
          </label>
          <Input value={email} disabled />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            Phone Number
          </label>
          <Input name="phone" defaultValue={profile?.phone ?? ""} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            Student ID / Roll No.
          </label>
          <Input
            name="student_identifier"
            defaultValue={profile?.student_identifier ?? profile?.roll_number ?? ""}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            College Name
          </label>
          <Input name="college_name" defaultValue={profile?.college_name ?? ""} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            Department
          </label>
          <Select
            name="department"
            defaultValue={(profile?.department_code || profile?.department || "CS").toUpperCase()}
          >
            {DEPARTMENT_OPTIONS.map((d) => (
              <option key={d.code} value={d.code}>
                {d.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            Course
          </label>
          <Input name="course" defaultValue={profile?.course ?? ""} placeholder="B.Sc. IT / B.Tech CS" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9BA3AB]">
            Year / Semester
          </label>
          <Input name="year_semester" defaultValue={profile?.year_semester ?? ""} placeholder="TY / Sem 5" />
        </div>
      </div>

      <Button type="submit" disabled={isPending}>
        <Save className="h-4 w-4" />
        {isPending ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}
