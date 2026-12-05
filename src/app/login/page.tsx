"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Shield, Lock, Mail, ArrowRight } from "lucide-react";
import { loginAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ui/EmptyState";

function LoginForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const nextPath = searchParams.get("next") ?? "";
  const [state, formAction, isPending] = React.useActionState(loginAction, { error: null });

  const errorMessage = state?.error || urlError;

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#303030] bg-[#151515]/95 p-8 shadow-[0_24px_60px_rgba(0,0,0,0.8)] backdrop-blur-xl">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#C62828]/50 bg-[#C62828]/15 text-[#C62828]">
          <Shield className="h-6 w-6" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C62828]">
          TECHNOLOGIA 2.0
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
          Access Command Portal
        </h1>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Sign in with your student or authorised organiser credentials.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-5">
          <ErrorBanner message={errorMessage} />
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#71717A]" />
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="student@college.edu"
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#C62828] hover:text-red-400 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#71717A]" />
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="pl-10"
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full mt-2" disabled={isPending}>
          {isPending ? "Authenticating..." : "Sign In"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-6 border-t border-[#303030] pt-5 text-center text-sm text-[#A1A1AA]">
        New participant?{" "}
        <Link href="/register" className="font-semibold text-white hover:text-[#C62828] transition-colors">
          Create Student Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090909] px-4 py-12 multiverse-grid">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(198,40,40,0.18),transparent_55%)]" />
      <div className="relative z-10 w-full flex flex-col items-center">
        <Link href="/" className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#A1A1AA] hover:text-white">
          ← Back to Technologia 2.0
        </Link>
        <React.Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-[#151515]" />}>
          <LoginForm />
        </React.Suspense>
      </div>
    </div>
  );
}
