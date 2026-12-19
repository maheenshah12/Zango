"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignUpForm({ nextDestination = "/dashboard" }: { nextDestination?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function signUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Complete all fields to create your account.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Authentication is not configured. Supabase environment variables are missing.");
      return;
    }

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextDestination)}`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push(nextDestination);
      return;
    }

    setNotice(`Account created. Check your email and confirm your address before continuing to ${nextDestination}.`);
  }

  return (
    <div className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">Email account creation</p>
      <form onSubmit={signUp} className="mt-5 grid gap-4" noValidate>
        <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
          Full name
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Ayesha Khan" className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60" />
        </label>
        <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60" />
        </label>
        <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
          Password
          <span className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="h-14 w-full border-2 border-ink bg-cream px-4 pr-16 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black">
              {showPassword ? "Hide" : "Show"}
            </button>
          </span>
        </label>
        <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
          Confirm Password
          <span className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat your password"
              className="h-14 w-full border-2 border-ink bg-cream px-4 pr-16 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black">
              {showPassword ? "Hide" : "Show"}
            </button>
          </span>
        </label>
        {error && <p role="alert" className="border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">{error}</p>}
        {notice && <p role="status" className="border-l-4 border-taxi-yellow bg-cream px-4 py-3 text-sm font-bold">{notice}</p>}
        <button type="submit" className="flex min-h-14 items-center justify-between border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[5px_5px_0_#171717]"><span>Create account</span><span>→</span></button>
      </form>
      <p className="mt-5 text-sm font-bold">Already registered? <Link href={`/sign-in?next=${encodeURIComponent(nextDestination)}`} className="underline decoration-2 underline-offset-4">Sign in</Link></p>
    </div>
  );
}
