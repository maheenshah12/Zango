"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

type FareStatus = "Pending" | "Accepted" | "Rejected";

type RouteFare = {
  label: string;
  route: string;
  pickup: string;
  destination: string;
  passengerA: {
    distance: number;
    detour: number;
    fare: number;
  };
  passengerB: {
    distance: number;
    detour: number;
    fare: number;
  };
};

const originalRoute: RouteFare = {
  label: "Original demo route",
  route: "Clifton to Gulshan-e-Iqbal",
  pickup: "Clifton, Block 2",
  destination: "Gulshan-e-Iqbal",
  passengerA: { distance: 10.4, detour: 4, fare: 644 },
  passengerB: { distance: 8.2, detour: 3, fare: 505 },
};

const revisedRoute: RouteFare = {
  label: "Revised demo route",
  route: "Clifton to Gulshan-e-Iqbal via University Road",
  pickup: "Clifton, Block 2",
  destination: "Gulshan-e-Iqbal",
  passengerA: { distance: 12, detour: 5, fare: 750 },
  passengerB: { distance: 9.2, detour: 4, fare: 578 },
};

export function FareBreakdown() {
  const reduceMotion = useReducedMotion();
  const [route, setRoute] = useState<RouteFare>(originalRoute);
  const [passengerAStatus, setPassengerAStatus] = useState<FareStatus>("Pending");
  const [passengerBStatus, setPassengerBStatus] = useState<FareStatus>("Pending");

  const totalFare = route.passengerA.fare + route.passengerB.fare;
  const cancelled = passengerAStatus === "Rejected" || passengerBStatus === "Rejected";
  const bothAccepted = passengerAStatus === "Accepted" && passengerBStatus === "Accepted";

  function changeRoute() {
    setRoute(revisedRoute);
    setPassengerAStatus("Pending");
    setPassengerBStatus("Pending");
  }

  function statusStyle(status: FareStatus) {
    if (status === "Accepted") return "bg-taxi-yellow";
    if (status === "Rejected") return "bg-orange text-white";
    return "bg-cream";
  }

  const passengers = [
    {
      name: "Passenger A",
      detail: "You · Clifton, Block 2",
      initials: "A",
      status: passengerAStatus,
      setStatus: setPassengerAStatus,
      fare: route.passengerA,
    },
    {
      name: "Passenger B",
      detail: "Areeba · Boat Basin",
      initials: "B",
      status: passengerBStatus,
      setStatus: setPassengerBStatus,
      fare: route.passengerB,
    },
  ] as const;

  return (
    <div>
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 border-b-2 border-ink pb-6"
      >
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">
              Simulated fare calculation
            </p>
            <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">
              FARE BREAKDOWN.
            </h1>
          </div>
          <button
            type="button"
            onClick={changeRoute}
            className="min-h-12 border-[3px] border-ink bg-white px-5 text-sm font-black shadow-[4px_4px_0_#171717] active:translate-y-1 active:shadow-none"
          >
            Change Route
          </button>
        </div>
      </motion.header>

      {route === revisedRoute && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 border-[3px] border-ink bg-taxi-yellow p-5 shadow-[5px_5px_0_#171717]"
          role="status"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em]">Revised route submitted</p>
          <p className="mt-2 text-sm font-bold">Both passengers must approve the revised route and fare again.</p>
        </motion.section>
      )}

      {cancelled ? (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className="mb-6 border-[3px] border-ink bg-orange p-5 text-white shadow-[6px_6px_0_#171717]"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em]">Fare rejected</p>
          <h2 className="mt-2 text-3xl font-black uppercase">Shared ride not confirmed</h2>
          <p className="mt-2 text-sm font-bold">One passenger did not accept the individual fare.</p>
        </motion.section>
      ) : bothAccepted ? (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          className="mb-6 border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717]"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em]">Live ride confirmation</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-4xl font-black uppercase">Shared Ride Confirmed</h2>
            <span className="border-2 border-ink bg-white px-3 py-1.5 text-sm font-black tracking-[0.12em]">
              SHARED PICKUP PIN: 4829
            </span>
          </div>
          <div className="mt-5 grid gap-3 border-t-2 border-ink pt-4 text-sm font-bold sm:grid-cols-2">
            <p>Reference: ZNG-26-KHI-118</p>
            <p>Driver: Imran Raza</p>
            <p>Vehicle: Yellow sedan · 2022</p>
            <p>Registration: KHI-624-ZNG</p>
            <p>Passengers: Passenger A + Areeba</p>
            <p>Route: {route.route}</p>
          </div>
          <p className="mt-4 text-xs font-bold">
            Individual fares: Passenger A PKR {route.passengerA.fare} · Passenger B PKR {route.passengerB.fare}
          </p>
        </motion.section>
      ) : (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 border-[3px] border-ink bg-white p-5 shadow-[5px_5px_0_#171717]"
        >
          <p className="text-xs font-black uppercase tracking-[0.14em] text-orange">Passenger confirmation required</p>
          <p className="mt-2 text-sm font-bold">Both passengers must accept their individual fare.</p>
        </motion.section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_0.72fr]">
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7"
        >
          <div className="flex items-end justify-between border-b-2 border-ink pb-5">
            <div>
              <p className="text-xs font-black uppercase text-orange">Estimated total</p>
              <p className="mt-2 text-5xl font-black sm:text-6xl">PKR {totalFare}</p>
            </div>
            <span className="border-2 border-ink bg-taxi-yellow px-2 py-1 text-xs font-black uppercase">
              Split fare
            </span>
          </div>

          <p className="mt-5 text-sm font-bold leading-6">
            The fare is split by each passenger&apos;s distance contribution and estimated detour, not 50/50.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {passengers.map((passenger) => (
              <article key={passenger.name} className="border-2 border-ink bg-cream p-4">
                <div className="flex items-center gap-3 border-b-2 border-ink pb-3">
                  <div className={`grid h-12 w-12 place-items-center border-2 border-ink font-black ${passenger.initials === "A" ? "bg-taxi-yellow" : "bg-orange text-white"}`}>
                    {passenger.initials}
                  </div>
                  <div>
                    <p className="font-black uppercase">{passenger.name}</p>
                    <p className="text-xs font-bold text-ink/60">{passenger.detail}</p>
                  </div>
                </div>

                <p className="mt-4 text-3xl font-black">PKR {passenger.fare.fare}</p>
                <p className="mt-1 text-xs font-black text-[#166534]">
                  Solo ride est: PKR {passenger.initials === "A" ? 980 : 840} • You save PKR {(passenger.initials === "A" ? 980 : 840) - passenger.fare.fare}
                </p>
                <div className="mt-3 grid gap-2 text-xs font-bold">
                  <p>Distance: {passenger.fare.distance} km × PKR 55 = PKR {Math.round(passenger.fare.distance * 55)}</p>
                  <p>Detour: {passenger.fare.detour} min × PKR 18 = PKR {passenger.fare.detour * 18}</p>
                  <p className="border-t-2 border-ink pt-2">Individual fare: PKR {passenger.fare.fare}</p>
                </div>

                <div className={`mt-4 border-2 border-ink px-3 py-2 text-xs font-black uppercase ${statusStyle(passenger.status)}`}>
                  Status: {passenger.status}
                </div>

                {!bothAccepted && !cancelled && passenger.status === "Pending" && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => passenger.setStatus("Accepted")}
                      className="min-h-11 border-2 border-ink bg-taxi-yellow text-xs font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => passenger.setStatus("Rejected")}
                      className="min-h-11 border-2 border-ink bg-white text-xs font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </motion.section>

        <motion.aside
          initial={reduceMotion ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="grid content-start gap-5"
        >
          <div className="border-[3px] border-ink bg-taxi-yellow p-5 shadow-[7px_7px_0_#171717]">
            <p className="text-xs font-black uppercase tracking-[0.14em]">How it is divided</p>
            <div className="mt-4 grid gap-3 text-sm font-bold">
              <p>Distance rate: PKR 55 / km</p>
              <p>Detour rate: PKR 18 / min</p>
              <p className="border-t-2 border-ink pt-3">Individual fare = distance contribution + detour contribution</p>
            </div>
          </div>

          <div className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717]">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-orange">Current route</p>
            <h2 className="mt-2 text-2xl font-black uppercase">{route.label}</h2>
            <p className="mt-3 text-sm font-bold">{route.pickup} → {route.destination}</p>
            <p className="mt-4 border-t-2 border-ink pt-3 text-xs font-bold">
              Demo distance and detour values only. No payment or real routing is used.
            </p>
          </div>

          <div className="border-[3px] border-ink bg-orange p-5 text-white shadow-[7px_7px_0_#171717]">
            <p className="text-xs font-black uppercase tracking-[0.14em]">Fare check</p>
            <p className="mt-3 text-2xl font-black">PKR {route.passengerA.fare + route.passengerB.fare}</p>
            <p className="mt-2 text-xs font-bold">PKR {route.passengerA.fare} + PKR {route.passengerB.fare} = PKR {totalFare}</p>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
