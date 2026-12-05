"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock, Mail, ArrowRight } from "lucide-react";
import { loginAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ErrorBanner } from "@/components/ui/EmptyState";
import { MultiverseBackdrop } from "@/components/public/MultiverseBackdrop";

function LoginForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const nextPath = searchParams.get("next") ?? "";
  const [state, formAction, isPending] = React.useActionState(loginAction, { error: null });

  const errorMessage = state?.error || urlError;

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#26372C] bg-[#0A120D]/92 p-8 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-xl emerald-glow-border">
      <div className="mb-8 text-center flex flex-col items-center">
        <BrandLogo size="md" className="mb-4" />
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#00C853]">
          AVENGERS: DOOMSDAY PORTAL
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-metallic">
          Access Command Portal
        </h1>
        <p className="mt-1 text-sm text-[#A3ADA5]">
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
          <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6E7A72]" />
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
            <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-[#A3ADA5]">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#00C853] hover:text-[#39FF88] transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6E7A72]" />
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

      <div className="mt-6 border-t border-[#26372C] pt-5 text-center text-sm text-[#A3ADA5]">
        New participant?{" "}
        <Link href="/register" className="font-semibold text-[#F5F7F5] hover:text-[#39FF88] transition-colors">
          Create Student Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050806] px-4 py-12">
      <MultiverseBackdrop />
      <div className="relative z-10 w-full flex flex-col items-center">
        <Link href="/" className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#A3ADA5] hover:text-[#39FF88]">
          ← Back to Technologia 2.0
        </Link>
        <React.Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-[#101B14]" />}>
          <LoginForm />
        </React.Suspense>
      </div>
    </div>
  );
}
