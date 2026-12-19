"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { MembershipStatus } from "@/lib/supabase/membership";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Draft = {
  name: string;
  age: string;
  phone: string;
  email: string;
  city: string;
  institution: string;
};

type MembershipApplicationReviewProps = {
  status: MembershipStatus | null;
  statusUnavailable: boolean;
};

function isDraft(value: unknown): value is Draft {
  if (!value || typeof value !== "object") return false;
  const draft = value as Record<string, unknown>;
  return ["name", "age", "phone", "email", "city", "institution"].every(
    (key) => typeof draft[key] === "string",
  );
}

function isMembershipStatus(value: unknown): value is MembershipStatus {
  return value === "ACTIVE";
}

export function MembershipApplicationReview({
  status,
  statusUnavailable,
}: MembershipApplicationReviewProps) {
  const reduceMotion = useReducedMotion();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [applicationStatus, setApplicationStatus] = useState(status);
  const [draftError, setDraftError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successPopupOpen, setSuccessPopupOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const raw = window.localStorage.getItem("zango-membership-draft");
      if (!raw) return;

      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isDraft(parsed)) {
          setDraftError("The saved application details are incomplete. Return to Membership and enter them again.");
          return;
        }
        setDraft(parsed);
      } catch (error) {
        console.error("Unable to read saved membership application details:", error);
        setDraftError("The saved application details could not be read. Return to Membership and enter them again.");
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  async function submitApplication() {
    if (!draft || submitting || statusUnavailable) return;
    setSubmitting(true);
    setSubmitError("");

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setSubmitError("Membership submission is unavailable because Supabase is not configured.");
      setSubmitting(false);
      return;
    }

    try {
      const { data, error } = await supabase.rpc("submit_membership_application", {
        p_full_name: draft.name,
        p_age: Number(draft.age),
        p_phone: draft.phone,
        p_email: draft.email,
        p_city: draft.city,
        p_institution: draft.institution || null,
      });

      if (error) {
        console.error("Unable to submit membership application:", error.message);
        setSubmitError("Your application could not be submitted. Please try again.");
        return;
      }

      if (!isMembershipStatus(data)) {
        console.error("Membership submission returned an unrecognized status.");
        setSubmitError("Your application status could not be confirmed. Refresh and check your Membership page.");
        return;
      }

      setApplicationStatus(data);
      window.localStorage.removeItem("zango-membership-draft");
      setSuccessPopupOpen(true);
    } catch (error) {
      console.error("Membership application request failed:", error);
      setSubmitError("Your application could not be submitted. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 border-b-2 border-ink pb-6"
      >
        <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Membership application</p>
        <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">REVIEW YOUR DETAILS.</h1>
      </motion.header>

      {statusUnavailable ? (
        <section className="border-[3px] border-ink bg-[#FFE8DD] p-6 shadow-[7px_7px_0_#171717]" role="alert">
          <h2 className="text-3xl font-black uppercase">Membership setup required</h2>
          <p className="mt-3 text-sm font-bold leading-6">
            The membership database migration must be applied before applications can be submitted or their status can be verified.
          </p>
          <Link href="/membership" className="mt-5 inline-flex min-h-12 items-center border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[4px_4px_0_#171717]">
            Back to Membership
          </Link>
        </section>
      ) : applicationStatus === "ACTIVE" ? (
        <section
          role="status"
          className="border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717]"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em]">Membership status</p>
          <h2 className="mt-3 text-4xl font-black uppercase">Membership active</h2>
          <p className="mt-4 text-sm font-bold leading-6">
            Your Member Pass is active. Identity, student, and workplace verification are separate and are not included with membership.
          </p>
          <Link href="/split-ride" className="mt-6 inline-flex min-h-12 items-center border-[3px] border-ink bg-white px-5 font-black shadow-[4px_4px_0_#171717]">
            Continue to Split a Ride →
          </Link>
        </section>
      ) : !draft ? (
        <section className="border-[3px] border-ink bg-white p-6 shadow-[7px_7px_0_#171717]">
          <h2 className="text-3xl font-black uppercase">No application draft found</h2>
          <p className="mt-3 text-sm font-bold">
            {draftError || "Return to Membership and complete the required fields first."}
          </p>
          <Link href="/membership" className="mt-5 inline-flex min-h-12 items-center border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[4px_4px_0_#171717]">
            Back to Membership →
          </Link>
        </section>
      ) : (
        <section className="grid gap-6 lg:grid-cols-[1fr_0.72fr]">
          <div className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
            <h2 className="border-b-2 border-ink pb-4 text-3xl font-black uppercase">Application details</h2>
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                ["Full name", draft.name],
                ["Age", draft.age],
                ["Phone", draft.phone],
                ["Email", draft.email],
                ["City", draft.city],
                ["Institution", draft.institution || "Not selected"],
              ].map(([label, value]) => (
                <div key={label} className="border-2 border-ink bg-cream p-4">
                  <dt className="text-xs font-black uppercase text-ink/55">{label}</dt>
                  <dd className="mt-2 font-black">{value}</dd>
                </div>
              ))}
            </dl>

            {submitError && (
              <p role="alert" className="mt-5 border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">
                {submitError}
              </p>
            )}

            <button
              type="button"
              onClick={submitApplication}
              disabled={submitting}
              className="mt-6 flex min-h-14 w-full items-center justify-between border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[5px_5px_0_#171717] disabled:cursor-wait disabled:opacity-60"
            >
              <span>{submitting ? "ACTIVATING MEMBERSHIP…" : "ACTIVATE MEMBERSHIP"}</span>
              <span aria-hidden="true">→</span>
            </button>
            <Link href="/membership" className="mt-4 inline-flex min-h-10 items-center text-sm font-black underline decoration-2 underline-offset-4">
              ← Edit details
            </Link>
          </div>

          <aside className="border-[3px] border-ink bg-taxi-yellow p-5 shadow-[7px_7px_0_#171717]">
            <p className="text-xs font-black uppercase tracking-[0.14em]">After submission</p>
            <h2 className="mt-3 text-3xl font-black uppercase">Active immediately</h2>
            <p className="mt-3 text-sm font-bold leading-6">
              A successful submission activates membership and enables Split a Ride. Identity, student, or corporate verification is not granted by membership.
            </p>
          </aside>
        </section>
      )}

      {successPopupOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-ink/70 p-4">
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="membership-success-title"
            className="w-full max-w-lg border-[3px] border-ink bg-taxi-yellow p-6 shadow-[8px_8px_0_#171717] sm:p-8"
          >
            <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">Membership activated</p>
            <h2 id="membership-success-title" className="mt-3 text-3xl font-black uppercase sm:text-4xl">
              Your Zango Membership Pass is Active!
            </h2>
            <p className="mt-4 text-sm font-bold leading-6">
              Your membership is saved to your account. Verification checks are separate from membership.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                autoFocus
                onClick={() => setSuccessPopupOpen(false)}
                className="min-h-12 border-[3px] border-ink bg-white px-5 font-black shadow-[4px_4px_0_#171717]"
              >
                Continue
              </button>
              <Link
                href="/split-ride"
                className="inline-flex min-h-12 items-center border-[3px] border-ink bg-orange px-5 font-black text-white shadow-[4px_4px_0_#171717]"
              >
                Split a Ride →
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
