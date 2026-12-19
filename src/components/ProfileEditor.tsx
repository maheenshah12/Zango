"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type ProfileData = {
  fullName: string;
  email: string;
  age: string;
  phone: string;
  preference: "" | "Anyone" | "Women only";
};

export function ProfileEditor({ initialProfile }: { initialProfile: ProfileData }) {
  const reduceMotion = useReducedMotion();
  const [profile, setProfile] = useState(initialProfile);
  const [draft, setDraft] = useState(initialProfile);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const initials = profile.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || profile.email.slice(0, 1).toUpperCase() || "?";

  async function saveProfile() {
    setError("");
    setSaved(false);

    if (!draft.fullName.trim()) {
      setError("Enter your full name.");
      return;
    }

    if (draft.age.trim()) {
      const age = Number(draft.age);
      if (!Number.isInteger(age) || age < 18 || age > 100) {
        setError("Enter a valid age between 18 and 100.");
        return;
      }
    }

    if (draft.phone.trim() && !/^03\d{9}$/.test(draft.phone)) {
      setError("Please enter a valid 11-digit mobile number (e.g., 03001234567).");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Profile updates are unavailable because Supabase is not configured.");
      return;
    }

    setSaving(true);
    try {
      const { data, error: updateError } = await supabase.auth.updateUser({
        data: {
          full_name: draft.fullName.trim(),
          age: draft.age.trim() ? Number(draft.age) : null,
          phone: draft.phone.trim() || null,
          gender_preference: draft.preference || null,
        },
      });

      if (updateError) {
        console.error("Unable to save profile changes:", updateError.message);
        setError("Your profile changes could not be saved. Please try again.");
        return;
      }

      const updatedMetadata = data.user.user_metadata;
      const updatedProfile: ProfileData = {
        fullName: typeof updatedMetadata.full_name === "string" ? updatedMetadata.full_name : "",
        email: data.user.email ?? profile.email,
        age: typeof updatedMetadata.age === "number" || typeof updatedMetadata.age === "string"
          ? String(updatedMetadata.age)
          : "",
        phone: typeof updatedMetadata.phone === "string" ? updatedMetadata.phone : "",
        preference: updatedMetadata.gender_preference === "Anyone" || updatedMetadata.gender_preference === "Women only"
          ? updatedMetadata.gender_preference
          : "",
      };

      setProfile(updatedProfile);
      setDraft(updatedProfile);
      setEditing(false);
      setSaved(true);
    } catch (updateError) {
      console.error("Profile update request failed:", updateError);
      setError("Your profile changes could not be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  function cancelEditing() {
    setDraft(profile);
    setError("");
    setEditing(false);
  }

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className="grid gap-6 lg:grid-cols-[280px_1fr]"
    >
      <aside className="flex flex-col justify-between border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717]">
        <div>
          <div className="grid h-28 w-28 place-items-center rounded-full border-[3px] border-ink bg-cream font-[family-name:var(--font-display)] text-4xl font-black shadow-[4px_4px_0_#171717]">
            {initials}
          </div>
          <p className="mt-6 text-[11px] font-black uppercase tracking-[0.16em] text-ink/75">
            Member profile
          </p>
          <h2 className="mt-2 break-words font-[family-name:var(--font-display)] text-4xl font-black uppercase leading-[0.95] tracking-[-0.04em]">
            {profile.fullName || "Name not set"}
          </h2>
          <p className="mt-3 break-all text-xs font-bold text-ink/80">{profile.email}</p>
        </div>

        <div className="mt-6 border-t-2 border-ink pt-4 text-xs font-black uppercase tracking-[0.06em]">
          <p>{profile.age ? `Age: ${profile.age}` : "Age not provided"}</p>
          <p className="mt-1 text-ink/75">
            Preference: {profile.preference || "Not set"}
          </p>
        </div>
      </aside>

      <div className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
        {saved && (
          <p role="status" className="mb-5 border-l-4 border-taxi-yellow bg-cream px-4 py-3 text-sm font-bold">
            Profile changes saved to your Zango account.
          </p>
        )}
        {error && (
          <p role="alert" className="mb-5 border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">
            {error}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
            Full name
            <input
              value={draft.fullName}
              disabled={!editing || saving}
              onChange={(event) => setDraft({ ...draft, fullName: event.target.value })}
              className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal disabled:opacity-70"
            />
          </label>
          <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
            Account email
            <input
              value={profile.email}
              readOnly
              className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal opacity-70"
            />
          </label>
          <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
            Age
            <input
              value={draft.age}
              disabled={!editing || saving}
              onChange={(event) => setDraft({ ...draft, age: event.target.value.replace(/\D/g, "").slice(0, 3) })}
              inputMode="numeric"
              className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal disabled:opacity-70"
            />
          </label>
          <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
            Phone number
            <input
              value={draft.phone}
              disabled={!editing || saving}
              onChange={(event) => setDraft({ ...draft, phone: event.target.value.replace(/\D/g, "").slice(0, 11) })}
              inputMode="numeric"
              pattern="03[0-9]{9}"
              maxLength={11}
              className="h-14 border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal disabled:opacity-70"
            />
          </label>
        </div>

        <fieldset className="mt-6">
          <legend className="mb-3 text-sm font-black uppercase tracking-[0.08em]">Gender preference</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["Anyone", "Women only"] as const).map((option) => (
              <label key={option} className={`flex min-h-12 cursor-pointer items-center gap-3 border-2 border-ink px-4 text-sm font-black ${draft.preference === option ? "bg-taxi-yellow" : "bg-cream"}`}>
                <input
                  type="radio"
                  name="profile-gender-preference"
                  checked={draft.preference === option}
                  disabled={!editing || saving}
                  onChange={() => setDraft({ ...draft, preference: option })}
                  className="h-4 w-4 accent-ink"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-wrap gap-3">
          {editing ? (
            <>
              <button
                type="button"
                onClick={saveProfile}
                disabled={saving}
                className="min-h-12 border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[4px_4px_0_#171717] active:translate-y-1 active:shadow-none disabled:cursor-wait disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="min-h-12 border-[3px] border-ink bg-white px-5 font-black shadow-[4px_4px_0_#171717] active:translate-y-1 active:shadow-none disabled:opacity-60"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setError("");
                setSaved(false);
                setEditing(true);
              }}
              className="min-h-12 border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[4px_4px_0_#171717] active:translate-y-1 active:shadow-none"
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
}
