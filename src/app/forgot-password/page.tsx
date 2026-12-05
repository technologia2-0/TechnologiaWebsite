"use client";

import * as React from "react";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { requestPasswordResetAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorBanner } from "@/components/ui/EmptyState";

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = React.useActionState(requestPasswordResetAction, {
    error: null,
    message: null,
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#090909] px-4 multiverse-grid">
      <div className="w-full max-w-md rounded-2xl border border-[#303030] bg-[#151515] p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[#C62828]/50 bg-[#C62828]/15 text-[#C62828]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-white">Reset Your Password</h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Enter your email to receive a password recovery link.
          </p>
        </div>

        {state?.error && <div className="mb-4"><ErrorBanner message={state.error} /></div>}
        {state?.message && (
          <div className="mb-4 rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-3 text-sm text-emerald-200">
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
          <Link href="/login" className="text-[#A1A1AA] hover:text-white">
            ← Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
