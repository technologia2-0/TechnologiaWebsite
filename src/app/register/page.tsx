"use client";

import * as React from "react";
import Link from "next/link";
import { UserPlus, CheckCircle2, ArrowRight } from "lucide-react";
import { registerAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ui/EmptyState";
import { DEPARTMENT_OPTIONS } from "@/lib/constants";

export default function RegisterPage() {
  const [state, formAction, isPending] = React.useActionState(registerAction, {
    error: null,
    message: null,
  });

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090909] px-4 py-12 multiverse-grid">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(198,40,40,0.18),transparent_55%)]" />

      <div className="relative z-10 w-full max-w-2xl">
        <div className="mb-6 text-center">
          <Link href="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A1A1AA] hover:text-white">
            ← Back to Technologia 2.0
          </Link>
        </div>

        <div className="rounded-2xl border border-[#303030] bg-[#151515]/95 p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <div className="mb-6 flex items-center gap-4 border-b border-[#303030] pb-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C62828]/50 bg-[#C62828]/15 text-[#C62828]">
              <UserPlus className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#C62828]">
                ONE ACCOUNT • ALL EIGHT ARENAS
              </p>
              <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                Student Registration
              </h1>
              <p className="text-xs text-[#A1A1AA]">
                Create your unified Technologia 2.0 profile to register across multiple competitions.
              </p>
            </div>
          </div>

          {state?.error && (
            <div className="mb-5">
              <ErrorBanner message={state.error} />
            </div>
          )}

          {state?.message ? (
            <div className="space-y-5 rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-white">Verification Email Dispatched</h2>
                <p className="text-sm text-emerald-200/90">{state.message}</p>
              </div>
              <Link href="/login">
                <Button className="mt-2">Proceed to Sign In</Button>
              </Link>
            </div>
          ) : (
            <form action={formAction} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Full Name *
                </label>
                <Input name="full_name" required placeholder="Tony Stark" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Email Address *
                </label>
                <Input name="email" type="email" required placeholder="student@college.edu" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Phone Number *
                </label>
                <Input name="phone" type="tel" required placeholder="+91 98765 43210" />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  College Name *
                </label>
                <Input
                  name="college_name"
                  required
                  defaultValue="Technologia Host Institute"
                  placeholder="Your College / Institute Name"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Department *
                </label>
                <Select name="department" required defaultValue="CS">
                  {DEPARTMENT_OPTIONS.map((dept) => (
                    <option key={dept.code} value={dept.code}>
                      {dept.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Course *
                </label>
                <Input name="course" required placeholder="B.Sc. CS / B.Tech IT / B.Sc. DS" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Year / Semester *
                </label>
                <Select name="year_semester" required defaultValue="SY / Sem 4">
                  <option value="FY / Sem 1">FY / Sem 1</option>
                  <option value="FY / Sem 2">FY / Sem 2</option>
                  <option value="SY / Sem 3">SY / Sem 3</option>
                  <option value="SY / Sem 4">SY / Sem 4</option>
                  <option value="TY / Sem 5">TY / Sem 5</option>
                  <option value="TY / Sem 6">TY / Sem 6</option>
                  <option value="Final Year / Sem 7-8">Final Year / Sem 7-8</option>
                  <option value="Postgraduate">Postgraduate</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Student ID / Roll Number
                </label>
                <Input name="student_identifier" placeholder="e.g. CS2026-042" />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Password (min 8 characters) *
                </label>
                <Input
                  name="password"
                  type="password"
                  minLength={8}
                  required
                  placeholder="Create a strong password"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <Button type="submit" size="lg" className="w-full" disabled={isPending}>
                  {isPending ? "Creating Account..." : "Create Student Account"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
          )}

          <div className="mt-6 border-t border-[#303030] pt-5 text-center text-sm text-[#A1A1AA]">
            Already have a Technologia 2.0 account?{" "}
            <Link href="/login" className="font-semibold text-white hover:text-[#C62828] transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
