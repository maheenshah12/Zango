"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { FormEvent } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function BookRideForm() {
  const reduceMotion = useReducedMotion();
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function swapLocations() {
    setPickup(destination);
    setDestination(pickup);
    setError("");
    setConfirmed(false);
  }

  async function continueRide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!pickup.trim() || !destination.trim()) {
      setError("Add both a pickup location and destination.");
      setConfirmed(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Ride booking is unavailable because Supabase is not configured.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) {
        setError("Please sign in to save your ride booking.");
        return;
      }

      const { error: insertError } = await supabase.from("ride_bookings").insert({
        user_id: authData.user.id,
        pickup: pickup.trim(),
        destination: destination.trim(),
        ride_type: "Solo",
        estimated_fare: 680,
        status: "CONFIRMED",
      });

      if (insertError) {
        console.error("Unable to save ride booking:", insertError.message);
        setError("Could not save your booking right now. Please try again.");
        setConfirmed(false);
        return;
      }

      setConfirmed(true);
    } catch (err) {
      console.error("Ride booking request failed:", err);
      setError("Could not save your booking right now. Please try again.");
      setConfirmed(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 border-b-2 border-ink pb-6"
      >
        <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">
          Karachi ride planner
        </p>
        <h1 className="text-[clamp(3.5rem,9vw,7.5rem)] font-black uppercase leading-[0.82]">
          WHERE TO NEXT?
        </h1>
      </motion.header>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.82fr]">
        <motion.form
          initial={reduceMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          onSubmit={continueRide}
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
                    setConfirmed(false);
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
              className="absolute right-4 top-[92px] z-10 grid h-11 w-11 place-items-center border-2 border-ink bg-white text-xl font-black shadow-[3px_3px_0_#171717] focus:outline-none"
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
                    setConfirmed(false);
                  }}
                  placeholder="e.g. Gulshan-e-Iqbal"
                  className="h-14 w-full border-2 border-ink bg-cream pl-11 pr-4 text-base font-bold normal-case tracking-normal outline-none placeholder:text-ink/45 focus:ring-4 focus:ring-orange/35"
                />
              </span>
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-4 border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">
              {error}
            </p>
          )}

          <section aria-labelledby="ride-summary" className="mt-6 border-t-2 border-ink pt-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 id="ride-summary" className="text-2xl font-black uppercase">Ride summary</h2>
              <span className="border-2 border-ink bg-taxi-yellow px-2 py-1 text-xs font-black uppercase">Preview</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="border-2 border-ink bg-cream p-3">
                <span className="block text-xs font-black uppercase text-ink/60">Route</span>
                <span className="mt-1 block font-bold">{pickup.trim() && destination.trim() ? "Ready to review" : "Not set"}</span>
              </div>
              <div className="border-2 border-ink bg-cream p-3">
                <span className="block text-xs font-black uppercase text-ink/60">Estimate</span>
                <span className="mt-1 block font-bold">Demo only</span>
              </div>
            </div>

            {pickup.trim() || destination.trim() ? (
              <p className="mt-4 text-sm font-bold leading-6">
                {pickup.trim() || "Pickup not set"} <span className="text-orange">→</span> {destination.trim() || "Destination not set"}
              </p>
            ) : null}
          </section>

          <motion.button
            type="submit"
            whileHover={reduceMotion ? undefined : { y: -3, x: -3 }}
            whileTap={reduceMotion ? undefined : { y: 3, x: 3 }}
            className="mt-6 flex min-h-14 w-full items-center justify-between border-[3px] border-ink bg-taxi-yellow px-5 text-base font-black shadow-[5px_5px_0_#171717] transition-colors hover:bg-[#FFD35A]"
          >
            <span>CONTINUE</span>
            <span aria-hidden="true" className="text-xl">→</span>
          </motion.button>
        </motion.form>

        <motion.aside
          initial={reduceMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="grid content-start gap-5"
        >
          <div className="relative min-h-[330px] overflow-hidden border-[3px] border-ink bg-white shadow-[7px_7px_0_#171717]">
            <div className="absolute left-4 top-4 z-10 border-2 border-ink bg-taxi-yellow px-3 py-2 text-xs font-black uppercase">
              Karachi · Preview map
            </div>

            <div className="dot-grid absolute inset-0 opacity-25" aria-hidden="true" />
            <svg viewBox="0 0 520 330" className="absolute inset-0 h-full w-full" role="img" aria-label="Illustrated Karachi route preview">
              <g fill="none" stroke="#171717" strokeLinecap="round" strokeLinejoin="round">
                <path d="M-20 250C85 220 120 120 220 130C330 140 350 42 540 20" stroke="#FFFDF8" strokeWidth="42" />
                <path d="M-20 250C85 220 120 120 220 130C330 140 350 42 540 20" stroke="#171717" strokeWidth="4" />
                <path d="M60 -10C90 90 180 190 245 340" stroke="#FFFDF8" strokeWidth="28" />
                <path d="M60 -10C90 90 180 190 245 340" stroke="#171717" strokeWidth="4" />
                <path d="M330 -10C310 95 320 190 410 340" stroke="#FFFDF8" strokeWidth="24" />
                <path d="M330 -10C310 95 320 190 410 340" stroke="#171717" strokeWidth="4" />
              </g>
              <g stroke="#171717" strokeWidth="5">
                <circle cx="135" cy="195" r="15" fill="#F5B800" />
                <circle cx="395" cy="92" r="15" fill="#F15A24" />
              </g>
              <path d="M135 195C180 162 210 150 260 150C310 150 348 120 395 92" fill="none" stroke="#171717" strokeWidth="5" strokeDasharray="10 12" />
            </svg>

            <div className="absolute bottom-4 left-4 right-4 border-2 border-ink bg-cream px-4 py-3 text-xs font-black">
              SIMULATED KARACHI LOCATION PREVIEW
            </div>
          </div>

          {confirmed ? (
            <motion.section
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="border-[3px] border-ink bg-orange p-5 text-white shadow-[7px_7px_0_#171717]"
            >
              <p className="text-xs font-black uppercase tracking-[0.16em]">Ride confirmed for preview</p>
              <h2 className="mt-3 text-3xl font-black uppercase">Route ready</h2>
              <p className="mt-3 text-sm font-bold leading-6">
                <span className="text-taxi-yellow">{pickup.trim()}</span>
                <span className="mx-2">→</span>
                <span className="text-taxi-yellow">{destination.trim()}</span>
              </p>
              <p className="mt-4 border-t-2 border-white/50 pt-3 text-xs font-bold">
                This is a demo confirmation. No ride has been booked.
              </p>
              <button
                type="button"
                onClick={() => setConfirmed(false)}
                className="mt-5 min-h-11 border-2 border-ink bg-cream px-4 text-sm font-black text-ink shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
              >
                Edit route
              </button>
            </motion.section>
          ) : (
            <div className="border-[3px] border-ink bg-cream p-5 shadow-[7px_7px_0_#171717]">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">Before you go</p>
              <p className="mt-2 text-sm font-bold leading-6">
                Complete both locations to preview your Zango route.
              </p>
            </div>
          )}
        </motion.aside>
      </div>
    </div>
  );
}
