"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { registerAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ErrorBanner } from "@/components/ui/EmptyState";
import { MultiverseBackdrop } from "@/components/public/MultiverseBackdrop";
import { DEPARTMENT_OPTIONS } from "@/lib/constants";

export default function RegisterPage() {
  const [state, formAction, isPending] = React.useActionState(registerAction, {
    error: null,
    message: null,
  });

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050806] px-4 py-12">
      <MultiverseBackdrop />

      <div className="relative z-10 w-full max-w-2xl">
        <div className="mb-6 text-center">
          <Link href="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A3ADA5] hover:text-[#39FF88]">
            ← Back to Technologia 2.0
          </Link>
        </div>

        <div className="rounded-2xl border border-[#26372C] bg-[#0A120D]/92 p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-xl emerald-glow-border">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#26372C] pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
                ONE ACCOUNT • ALL EIGHT ARENAS
              </p>
              <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-metallic">
                Student Registration
              </h1>
              <p className="text-xs text-[#A3ADA5]">
                Create your unified Technologia 2.0 profile to register across multiple competitions.
              </p>
            </div>
            <BrandLogo size="sm" />
          </div>

          {state?.error && (
            <div className="mb-5">
              <ErrorBanner message={state.error} />
            </div>
          )}

          {state?.message ? (
            <div className="space-y-5 rounded-xl border border-[#00C853]/50 bg-[#101B14] p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#39FF88]" />
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#F5F7F5]">Verification Email Dispatched</h2>
                <p className="text-sm text-[#AEB8B1]">{state.message}</p>
              </div>
              <Link href="/login">
                <Button className="mt-2">Proceed to Sign In</Button>
              </Link>
            </div>
          ) : (
            <form action={formAction} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                  Full Name *
                </label>
                <Input name="full_name" required placeholder="Enter your full name" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                  Email Address *
                </label>
                <Input name="email" type="email" required placeholder="student@college.edu" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                  Phone Number *
                </label>
                <Input name="phone" type="tel" required placeholder="+91 98765 43210" />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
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
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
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
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                  Course *
                </label>
                <Input name="course" required placeholder="B.Sc. CS / B.Tech IT / B.Sc. DS" />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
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
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
                  Student ID / Roll Number
                </label>
                <Input name="student_identifier" placeholder="e.g. CS2026-042" />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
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

          <div className="mt-6 border-t border-[#26372C] pt-5 text-center text-sm text-[#A3ADA5]">
            Already have a Technologia 2.0 account?{" "}
            <Link href="/login" className="font-semibold text-[#F5F7F5] hover:text-[#39FF88] transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
