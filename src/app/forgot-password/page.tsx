"use client";

import * as React from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { requestPasswordResetAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ui/EmptyState";
import { MultiverseBackdrop } from "@/components/public/MultiverseBackdrop";

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = React.useActionState(requestPasswordResetAction, {
    error: null,
    message: null,
  });

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#050806] px-4">
      <MultiverseBackdrop />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#26372C] bg-[#0A120D]/92 p-8 shadow-2xl emerald-glow-border">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#00C853]/50 bg-[#008F52]/20 text-[#39FF88]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-[#F5F7F5]">Reset Your Password</h1>
          <p className="mt-1 text-sm text-[#A3ADA5]">
            Enter your email to receive a password recovery link.
          </p>
        </div>

        {state?.error && <div className="mb-4"><ErrorBanner message={state.error} /></div>}
        {state?.message && (
          <div className="mb-4 rounded-xl border border-[#00C853]/50 bg-[#101B14] p-3 text-sm text-[#39FF88]">
            {state.message}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <Input name="email" type="email" required placeholder="student@college.edu" />
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Sending Reset Link..." : "Send Reset Link"}
          </Button>
        </form>

        <div className="mt-5 text-center text-sm">
          <Link href="/login" className="text-[#A3ADA5] hover:text-[#39FF88]">
            ← Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
