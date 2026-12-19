"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type PassengerPreference = "Anyone" | "Women only";

const quickHubs = [
  "SMIU",
  "NED University",
  "KU",
  "Gulshan-e-Iqbal",
  "Clifton",
  "Numaish",
  "PIDC",
];

function formatLocalDateTimeInput(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function SplitRideForm() {
  const reduceMotion = useReducedMotion();
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [departure, setDeparture] = useState("");
  const [departurePreset, setDeparturePreset] = useState<"now" | "15m" | null>(null);
  const [preference, setPreference] = useState<PassengerPreference>("Anyone");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [membershipRequired, setMembershipRequired] = useState(false);
  const [requestId, setRequestId] = useState("");

  function swapLocations() {
    setPickup(destination);
    setDestination(pickup);
    setError("");
    setSubmitted(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!pickup.trim() || !destination.trim() || !departure || !Number.isFinite(new Date(departure).getTime())) {
      setError("Add a pickup, destination, and departure date and time.");
      setSubmitted(false);
      return;
    }

    setError("");
    setMembershipRequired(false);
    setSubmitting(true);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Shared-ride requests are unavailable because Supabase is not configured.");
      setSubmitting(false);
      return;
    }

    try {
      const { data, error: submissionError } = await supabase.rpc("create_shared_ride_request", {
        p_pickup: pickup.trim(),
        p_destination: destination.trim(),
        p_departure_at: new Date(departure).toISOString(),
        p_passenger_preference: preference,
      });

      if (submissionError) {
        if (submissionError.message.includes("ACTIVE_MEMBERSHIP_REQUIRED")) {
          setMembershipRequired(true);
          setError("Activate your membership before submitting a shared-ride request.");
        } else {
          console.error("Unable to submit shared-ride request:", submissionError.message);
          setError("Your shared-ride request could not be submitted. Please try again.");
        }
        setSubmitting(false);
        return;
      }

      if (typeof data !== "string") {
        console.error("Shared-ride submission returned no request ID.");
        setError("Your request status could not be confirmed. Refresh and check your rides.");
        setSubmitting(false);
        return;
      }

      setRequestId(data);
      setSubmitted(true);
      setSubmitting(false);
    } catch (submissionError) {
      console.error("Shared-ride submission failed:", submissionError);
      setError("Your shared-ride request could not be submitted. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  function startNewRequest() {
    setPickup("");
    setDestination("");
    setDeparture("");
    setPreference("Anyone");
    setRequestId("");
    setError("");
    setSubmitted(false);
  }

  const departureLabel = departure
    ? new Date(departure).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not selected";

  return (
    <div>
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 border-b-2 border-ink pb-6"
      >
        <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">
          Karachi shared rides
        </p>
        <h1 className="max-w-[900px] text-[clamp(3.25rem,8.5vw,7.25rem)] font-black uppercase leading-[0.82]">
          SHARE THE RIDE. SPLIT THE COST.
        </h1>
      </motion.header>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.72fr]">
        <motion.form
          initial={reduceMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          onSubmit={handleSubmit}
          className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7"
          noValidate
        >
          <div className="relative grid gap-4">
            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
              Pickup location
              <span className="relative">
                <span className="absolute left-4 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-ink bg-taxi-yellow" aria-hidden="true" />
                <input
                  value={pickup}
                  onChange={(event) => {
                    setPickup(event.target.value);
                    setError("");
                    setSubmitted(false);
                  }}
                  placeholder="e.g. Clifton"
                  className="h-14 w-full border-2 border-ink bg-cream pl-11 pr-4 text-base font-bold normal-case tracking-normal outline-none placeholder:text-ink/45 focus:ring-4 focus:ring-taxi-yellow/60"
                />
              </span>
            </label>

            <motion.button
              type="button"
              onClick={swapLocations}
              whileHover={reduceMotion ? undefined : { rotate: 180, y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
              aria-label="Swap pickup and destination"
              title="Swap locations"
              className="absolute right-4 top-[92px] z-10 grid h-11 w-11 place-items-center border-2 border-ink bg-white text-xl font-black shadow-[3px_3px_0_#171717]"
            >
              ⇅
            </motion.button>

            <label className="grid gap-2 text-sm font-black uppercase tracking-[0.08em]">
              Destination
              <span className="relative">
                <span className="absolute left-4 top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-2 border-ink bg-orange" aria-hidden="true" />
                <input
                  value={destination}
                  onChange={(event) => {
                    setDestination(event.target.value);
                    setError("");
                    setSubmitted(false);
                  }}
                  placeholder="e.g. Gulshan-e-Iqbal"
                  className="h-14 w-full border-2 border-ink bg-cream pl-11 pr-4 text-base font-bold normal-case tracking-normal outline-none placeholder:text-ink/45 focus:ring-4 focus:ring-orange/35"
                />
              </span>
            </label>

            <div className="grid gap-2">
              <p className="text-[11px] font-black uppercase tracking-[0.12em] text-ink/70">
                Quick-select Karachi hubs
              </p>
              <div className="flex flex-wrap gap-1.5">
                {quickHubs.map((hub) => (
                  <button
                    key={hub}
                    type="button"
                    onClick={() => {
                      if (!pickup.trim()) {
                        setPickup(hub);
                      } else {
                        setDestination(hub);
                      }
                      setError("");
                      setSubmitted(false);
                    }}
                    className="border-2 border-ink bg-cream px-2.5 py-1 text-xs font-black transition-colors hover:bg-taxi-yellow active:translate-y-0.5"
                  >
                    {hub}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="preferred-departure" className="text-sm font-black uppercase tracking-[0.08em]">
                  Preferred departure
                </label>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDeparture(formatLocalDateTimeInput(new Date()));
                      setDeparturePreset("now");
                      setError("");
                      setSubmitted(false);
                    }}
                    className={`border-2 border-ink px-2.5 py-1 text-xs font-black transition-colors active:translate-y-0.5 ${
                      departurePreset === "now" ? "bg-taxi-yellow" : "bg-cream hover:bg-taxi-yellow/60"
                    }`}
                  >
                    Leave Now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeparture(formatLocalDateTimeInput(new Date(Date.now() + 15 * 60_000)));
                      setDeparturePreset("15m");
                      setError("");
                      setSubmitted(false);
                    }}
                    className={`border-2 border-ink px-2.5 py-1 text-xs font-black transition-colors active:translate-y-0.5 ${
                      departurePreset === "15m" ? "bg-taxi-yellow" : "bg-cream hover:bg-taxi-yellow/60"
                    }`}
                  >
                    In 15 mins
                  </button>
                </div>
              </div>
              <input
                id="preferred-departure"
                type="datetime-local"
                value={departure}
                onChange={(event) => {
                  setDeparture(event.target.value);
                  setDeparturePreset(null);
                  setError("");
                  setSubmitted(false);
                }}
                className="h-14 w-full border-2 border-ink bg-cream px-4 text-base font-bold normal-case tracking-normal outline-none focus:ring-4 focus:ring-taxi-yellow/60"
              />
            </div>
          </div>

          <fieldset className="mt-6">
            <legend className="mb-3 text-sm font-black uppercase tracking-[0.08em]">
              Passenger preference
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {(["Anyone", "Women only"] as PassengerPreference[]).map((option) => (
                <label
                  key={option}
                  className={`flex min-h-12 cursor-pointer items-center gap-3 border-2 border-ink px-4 text-sm font-black transition-colors ${preference === option ? "bg-taxi-yellow" : "bg-cream hover:bg-white"}`}
                >
                  <input
                    type="radio"
                    name="passenger-preference"
                    value={option}
                    checked={preference === option}
                    onChange={() => {
                      setPreference(option);
                      setSubmitted(false);
                    }}
                    className="h-4 w-4 accent-ink"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="mt-4 border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">
              {error}
            </p>
          )}

          <motion.button
            type="submit"
            disabled={submitting}
            whileHover={reduceMotion ? undefined : { y: -3, x: -3 }}
            whileTap={reduceMotion ? undefined : { y: 3, x: 3 }}
            className="mt-6 flex min-h-14 w-full items-center justify-between border-[3px] border-ink bg-orange px-5 text-base font-black text-white shadow-[5px_5px_0_#171717] transition-colors hover:bg-[#FF7040] disabled:cursor-wait disabled:opacity-60"
          >
            <span>{submitting ? "SUBMITTING REQUEST…" : "SUBMIT SHARED-RIDE REQUEST"}</span>
            <span aria-hidden="true" className="text-xl">→</span>
          </motion.button>
          {membershipRequired && (
            <Link
              href="/membership?required=split-ride"
              className="mt-4 inline-flex min-h-12 items-center border-2 border-ink bg-taxi-yellow px-4 text-sm font-black shadow-[3px_3px_0_#171717]"
            >
              CREATE MEMBER PASS →
            </Link>
          )}
        </motion.form>

        <motion.aside
          initial={reduceMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="grid content-start gap-5"
        >
          <div className="border-[3px] border-ink bg-taxi-yellow p-5 shadow-[7px_7px_0_#171717]">
            <p className="text-xs font-black uppercase tracking-[0.16em]">Match preferences</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="border-2 border-ink bg-cream p-4">
                <span className="block text-3xl font-black">10</span>
                <span className="mt-1 block text-xs font-black uppercase">minutes max detour</span>
              </div>
              <div className="border-2 border-ink bg-cream p-4">
                <span className="block text-3xl font-black">15</span>
                <span className="mt-1 block text-xs font-black uppercase">minutes request expiry</span>
              </div>
            </div>
          </div>

          <div className="relative min-h-[250px] overflow-hidden border-[3px] border-ink bg-white shadow-[7px_7px_0_#171717]">
            <div className="dot-grid absolute inset-0 opacity-20" aria-hidden="true" />
            <div className="absolute left-4 top-4 border-2 border-ink bg-cream px-3 py-2 text-xs font-black uppercase">
              Karachi · Match preview
            </div>
            <svg viewBox="0 0 520 250" className="absolute inset-0 h-full w-full" role="img" aria-label="Illustrated split ride route preview">
              <g fill="none" stroke="#171717" strokeLinecap="round" strokeLinejoin="round">
                <path d="M-20 210C70 160 110 90 210 118C310 146 360 55 540 36" stroke="#FFFDF8" strokeWidth="36" />
                <path d="M-20 210C70 160 110 90 210 118C310 146 360 55 540 36" stroke="#171717" strokeWidth="4" />
              </g>
              <g stroke="#171717" strokeWidth="5">
                <circle cx="118" cy="142" r="16" fill="#F5B800" />
                <circle cx="395" cy="78" r="16" fill="#F15A24" />
              </g>
              <path d="M118 142C210 118 300 142 395 78" fill="none" stroke="#171717" strokeWidth="5" strokeDasharray="10 12" />
            </svg>
            <div className="absolute bottom-4 left-4 right-4 border-2 border-ink bg-taxi-yellow px-4 py-3 text-xs font-black">
              LIVE MATCHING REQUEST
            </div>
          </div>

          {submitted ? (
            <motion.section
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="border-[3px] border-ink bg-orange p-5 text-white shadow-[7px_7px_0_#171717]"
            >
              <p className="text-xs font-black uppercase tracking-[0.16em]">Shared-ride request submitted</p>
              <h2 className="mt-3 text-3xl font-black uppercase">Request saved</h2>
              <p className="mt-3 text-sm font-bold leading-6">
                {pickup.trim()} <span className="text-taxi-yellow">→</span> {destination.trim()}
              </p>
              <div className="mt-4 border-t-2 border-white/50 pt-3 text-xs font-bold">
                <p>{preference}</p>
                <p className="mt-1">Departure: {departureLabel}</p>
                <p className="mt-1">Request ID · {requestId.slice(0, 8).toUpperCase()}</p>
              </div>
              <p className="mt-4 text-xs font-bold">
                Ready to match with verified co-riders along your route.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/matching?requestId=${encodeURIComponent(requestId)}`}
                  className="inline-flex min-h-11 items-center border-2 border-ink bg-taxi-yellow px-4 text-sm font-black text-ink shadow-[3px_3px_0_#171717] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  Find matches →
                </Link>
                <button
                  type="button"
                  onClick={startNewRequest}
                  className="min-h-11 border-2 border-ink bg-cream px-4 text-sm font-black text-ink shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                >
                  Create another request
                </button>
              </div>
            </motion.section>
          ) : (
            <div className="border-[3px] border-ink bg-cream p-5 shadow-[7px_7px_0_#171717]">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">Before you match</p>
              <p className="mt-2 text-sm font-bold leading-6">
                Complete the route and departure time to preview a split-ride request.
              </p>
            </div>
          )}
        </motion.aside>
      </div>
    </div>
  );
}
