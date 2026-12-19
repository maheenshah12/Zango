"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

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
      setError("Authentication is not configured.");
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      return;
    }

    setNotice("Password updated successfully.");
    window.setTimeout(() => router.push("/dashboard"), 700);
  }

  return (
    <form onSubmit={updatePassword} noValidate className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
      {["New password", "Confirm new password"].map((label, index) => (
        <label key={label} className="mt-4 grid gap-2 text-sm font-black uppercase tracking-[0.08em] first:mt-0">
          {label}
          <span className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={index === 0 ? password : confirmPassword}
              onChange={(event) => index === 0 ? setPassword(event.target.value) : setConfirmPassword(event.target.value)}
              placeholder="At least 8 characters"
              className="h-14 w-full border-2 border-ink bg-cream px-4 pr-16 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black">
              {showPassword ? "Hide" : "Show"}
            </button>
          </span>
        </label>
      ))}
      {error && <p role="alert" className="mt-5 border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">{error}</p>}
      {notice && <p role="status" className="mt-5 border-l-4 border-taxi-yellow bg-cream px-4 py-3 text-sm font-bold">{notice}</p>}
      <button type="submit" className="mt-6 flex min-h-14 w-full items-center justify-between border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[5px_5px_0_#171717]">
        <span>Update password</span><span>→</span>
      </button>
    </form>
  );
}
