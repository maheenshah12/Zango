"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

type ApprovalStatus = "Pending" | "Accepted" | "Rejected";
type DriverStatus = "Pending" | "Accepted" | "Rejected";

const passengerOne = {
  name: "You",
  initials: "YO",
  pickup: "Clifton, Block 2",
  destination: "Gulshan-e-Iqbal",
  badges: ["Phone Verified", "Identity Verified"],
};

const passengerTwo = {
  name: "Areeba",
  initials: "AR",
  pickup: "Boat Basin",
  destination: "University Road",
  badges: ["Phone Verified", "Identity Verified"],
};

export function RideApproval() {
  const reduceMotion = useReducedMotion();
  const searchParams = useSearchParams();
  const pickupParam = searchParams.get("pickup")?.trim() || passengerOne.pickup;
  const destinationParam = searchParams.get("destination")?.trim() || passengerOne.destination;
  const riderName = searchParams.get("rider")?.trim() || passengerTwo.name;
  const riderTag = searchParams.get("tag")?.trim() || "NED University • Verified Student";
  const requestIdParam = searchParams.get("requestId")?.trim() || "";

  const riderInitials = riderName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2) || passengerTwo.initials;

  const fareHref = (() => {
    const params = new URLSearchParams();
    if (requestIdParam) params.set("requestId", requestIdParam);
    params.set("pickup", pickupParam);
    params.set("destination", destinationParam);
    params.set("rider", riderName);
    params.set("tag", riderTag);
    return `/fare-breakdown?${params.toString()}`;
  })();

  const [youStatus, setYouStatus] = useState<ApprovalStatus>("Pending");
  const [areebaStatus, setAreebaStatus] = useState<ApprovalStatus>("Pending");
  const [driverStatus, setDriverStatus] = useState<DriverStatus>("Pending");

  const passengerCancelled = youStatus === "Rejected" || areebaStatus === "Rejected";
  const passengersApproved = youStatus === "Accepted" && areebaStatus === "Accepted";

  function passengerStatusStyle(status: ApprovalStatus) {
    if (status === "Accepted") return "bg-taxi-yellow";
    if (status === "Rejected") return "bg-orange text-white";
    return "bg-cream";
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
          Simulated approval flow
        </p>
        <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">
          CONFIRM THE RIDE.
        </h1>
      </motion.header>

      {!passengersApproved && !passengerCancelled && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 border-[3px] border-ink bg-taxi-yellow p-5 shadow-[6px_6px_0_#171717]"
          aria-live="polite"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em]">Passenger approval required</p>
          <p className="mt-2 text-sm font-bold">
            Both passengers must accept. No approval is automatic.
          </p>
        </motion.section>
      )}

      {passengerCancelled && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className="mb-6 border-[3px] border-ink bg-orange p-5 text-white shadow-[6px_6px_0_#171717]"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em]">Matching cancelled</p>
          <h2 className="mt-2 text-3xl font-black uppercase">Shared ride rejected</h2>
          <p className="mt-2 text-sm font-bold">
            One passenger rejected the match. No driver approval is shown.
          </p>
        </motion.section>
      )}

      {passengersApproved && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className="mb-6 border-[3px] border-ink bg-taxi-yellow p-5 shadow-[6px_6px_0_#171717]"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em]">Mutual passenger approval complete</p>
          <h2 className="mt-2 text-3xl font-black uppercase">Both passengers accepted</h2>
        </motion.section>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {[passengerOne, passengerTwo].map((passenger, index) => {
          const status = index === 0 ? youStatus : areebaStatus;
          const setStatus = index === 0 ? setYouStatus : setAreebaStatus;
          const cancelledByThisPassenger = status === "Rejected";

          return (
            <motion.article
              key={passenger.name}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="border-[3px] border-ink bg-white shadow-[7px_7px_0_#171717]"
            >
              <div className="flex items-center gap-4 border-b-2 border-ink p-5">
                <div className={`grid h-16 w-16 shrink-0 place-items-center border-[3px] border-ink text-lg font-black ${index === 0 ? "bg-taxi-yellow" : "bg-orange text-white"}`}>
                  {index === 0 ? passenger.initials : riderInitials}
                </div>
                <div>
                  <p className="text-2xl font-black uppercase">{index === 0 ? passenger.name : riderName}</p>
                  <p className="mt-1 text-xs font-black uppercase text-orange">{index === 0 ? "Your ride request" : riderTag}</p>
                </div>
              </div>

              <div className="p-5">
                <div className="grid gap-3 text-sm font-bold">
                  <p><span className="text-ink/55">Pickup:</span> {index === 0 ? pickupParam : passenger.pickup}</p>
                  <p><span className="text-ink/55">Destination:</span> {index === 0 ? destinationParam : passenger.destination}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {passenger.badges.map((badge) => (
                    <span key={badge} className="border-2 border-ink bg-cream px-2 py-1 text-[10px] font-black uppercase">
                      ✓ {badge}
                    </span>
                  ))}
                </div>

                <div className={`mt-5 border-2 border-ink px-4 py-3 text-sm font-black uppercase ${passengerStatusStyle(status)}`}>
                  Status: {status}
                </div>

                {status === "Pending" && !passengerCancelled && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <motion.button
                      type="button"
                      whileTap={reduceMotion ? undefined : { y: 2 }}
                      onClick={() => setStatus("Accepted")}
                      className="min-h-12 border-2 border-ink bg-taxi-yellow text-sm font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                    >
                      Accept
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={reduceMotion ? undefined : { y: 2 }}
                      onClick={() => setStatus("Rejected")}
                      className="min-h-12 border-2 border-ink bg-white text-sm font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                    >
                      Reject
                    </motion.button>
                  </div>
                )}

                {cancelledByThisPassenger && (
                  <p className="mt-4 text-sm font-bold text-orange">This passenger rejected the match.</p>
                )}
              </div>
            </motion.article>
          );
        })}
      </div>

      {passengersApproved && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="mt-8"
        >
          <div className="mb-5 border-b-2 border-ink pb-4">
            <p className="text-sm font-black uppercase tracking-[0.14em] text-orange">Next step</p>
            <h2 className="mt-2 text-4xl font-black uppercase">Approve the driver</h2>
          </div>

          {driverStatus === "Accepted" ? (
            <div role="status" className="border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717]">
              <p className="text-xs font-black uppercase tracking-[0.14em]">Shared ride approved</p>
              <h3 className="mt-3 text-4xl font-black uppercase">You are ready to continue</h3>
              <p className="mt-3 text-sm font-bold">
                Both riders and driver have confirmed. Proceed to view your split fare.
              </p>
              <Link
                href={fareHref}
                className="mt-5 inline-flex min-h-12 items-center border-[3px] border-ink bg-white px-5 font-black shadow-[4px_4px_0_#171717] active:translate-y-1 active:shadow-none"
              >
                Continue to Fare →
              </Link>
            </div>
          ) : driverStatus === "Rejected" ? (
            <div role="status" className="border-[3px] border-ink bg-orange p-6 text-white shadow-[7px_7px_0_#171717]">
              <p className="text-xs font-black uppercase tracking-[0.14em]">Driver decision</p>
              <h3 className="mt-3 text-4xl font-black uppercase">Shared ride not approved</h3>
              <p className="mt-3 text-sm font-bold">
                The demo driver rejected this ride request.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-[180px_1fr] border-[3px] border-ink bg-white shadow-[7px_7px_0_#171717]">
              <div className="grid min-h-[180px] place-items-center border-b-[3px] border-ink bg-orange text-white md:border-b-0 md:border-r-[3px]">
                <div className="grid h-28 w-28 place-items-center rounded-full border-[3px] border-ink bg-taxi-yellow text-3xl font-black text-ink">
                  IR
                </div>
              </div>
              <div className="p-5">
                <p className="text-xs font-black uppercase text-orange">Verified Zango Driver</p>
                <h3 className="mt-2 text-3xl font-black uppercase">Imran Raza</h3>
                <p className="mt-3 text-sm font-bold">Yellow sedan · 2022</p>
                <p className="mt-1 text-sm font-bold">Registration: KHI-624-ZNG</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="border-2 border-ink bg-cream px-2 py-1 text-[10px] font-black uppercase">✓ Phone Verified</span>
                  <span className="border-2 border-ink bg-cream px-2 py-1 text-[10px] font-black uppercase">Demo Vehicle Verified</span>
                </div>
                <p className="mt-4 text-xs font-bold text-ink/70">
                  Verification labels are simulated and do not guarantee safety.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    whileTap={reduceMotion ? undefined : { y: 2 }}
                    onClick={() => setDriverStatus("Accepted")}
                    className="min-h-12 border-2 border-ink bg-taxi-yellow text-sm font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                  >
                    Accept Driver
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={reduceMotion ? undefined : { y: 2 }}
                    onClick={() => setDriverStatus("Rejected")}
                    className="min-h-12 border-2 border-ink bg-orange text-sm font-black text-white shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                  >
                    Reject Driver
                  </motion.button>
                </div>
              </div>
            </div>
          )}
        </motion.section>
      )}
    </div>
  );
}
