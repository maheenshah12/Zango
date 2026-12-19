"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignInPhoneForm({ nextDestination = "/dashboard" }: { nextDestination?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"sign-in" | "forgot">("sign-in");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const authError = new URLSearchParams(window.location.search).get("auth_error");
      if (authError === "missing_config") setError("Authentication is not configured.");
      if (authError === "auth_failed") setError("The email confirmation or password recovery link is invalid or has expired.");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication is not configured. Supabase environment variables are missing.");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push(nextDestination);
  }

  async function sendResetLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!email.trim()) {
      setError("Enter your email address.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication is not configured. Supabase environment variables are missing.");
      return;
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setNotice("Password reset email sent. Check your inbox for the secure reset link.");
  }

  return (
    <div className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">
        {mode === "sign-in" ? "Email sign in" : "Forgot password"}
      </p>

      <form onSubmit={mode === "sign-in" ? signIn : sendResetLink} className="mt-5 grid gap-4" noValidate>
        <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
          />
        </label>

        {mode === "sign-in" && (
          <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
            Password
            <span className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                className="h-14 w-full border-2 border-ink bg-cream px-4 pr-16 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>
        )}

        {error && <p role="alert" className="border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">{error}</p>}
        {notice && <p role="status" className="border-l-4 border-taxi-yellow bg-cream px-4 py-3 text-sm font-bold">{notice}</p>}

        <button type="submit" className="flex min-h-14 items-center justify-between border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[5px_5px_0_#171717]">
          <span>{mode === "sign-in" ? "Sign In" : "Send reset link"}</span><span>→</span>
        </button>
      </form>

      {mode === "sign-in" ? (
        <button type="button" onClick={() => { setMode("forgot"); setError(""); setNotice(""); }} className="mt-4 text-sm font-black underline decoration-2 underline-offset-4">
          Forgot password?
        </button>
      ) : (
        <button type="button" onClick={() => { setMode("sign-in"); setError(""); setNotice(""); }} className="mt-4 text-sm font-black underline decoration-2 underline-offset-4">
          Back to sign in
        </button>
      )}

      <p className="mt-5 text-sm font-bold">New to Zango? <Link href={`/sign-up?next=${encodeURIComponent(nextDestination)}`} className="underline decoration-2 underline-offset-4">Create account</Link></p>
    </div>
  );
}
