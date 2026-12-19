"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

type Passenger = {
  name: string;
  age: number;
  initials: string;
  gender: "woman" | "man";
  communityTag: string;
  pickup: string;
  destination: string;
  compatibility: number;
  detour: number;
  badges: string[];
  color: string;
  estimatedSoloFare: number;
  estimatedSplitFare: number;
  savings: number;
};

export type ActiveRideRequest = {
  id: string;
  pickup: string;
  destination: string;
  departureLabel: string;
  passengerPreference: "Anyone" | "Women only";
};

type PassengerMatchingProps = {
  activeRequest: ActiveRideRequest | null;
  requestMessage?: string;
};

type DemoProfile = Omit<
  Passenger,
  "pickup" | "destination" | "estimatedSplitFare" | "savings"
>;

const demoProfiles: DemoProfile[] = [
  {
    name: "Areeba",
    age: 26,
    initials: "AR",
    gender: "woman",
    communityTag: "NED University • Student",
    compatibility: 92,
    detour: 6,
    badges: ["Phone Verified", "Identity Verified"],
    color: "bg-taxi-yellow",
    estimatedSoloFare: 900,
  },
  {
    name: "Hamza",
    age: 29,
    initials: "HM",
    gender: "man",
    communityTag: "Systems Ltd • Verified",
    compatibility: 84,
    detour: 8,
    badges: ["Phone Verified", "Identity Verified"],
    color: "bg-orange text-white",
    estimatedSoloFare: 1000,
  },
  {
    name: "Sana",
    age: 24,
    initials: "SN",
    gender: "woman",
    communityTag: "IBA • Student",
    compatibility: 78,
    detour: 10,
    badges: ["Phone Verified"],
    color: "bg-white",
    estimatedSoloFare: 800,
  },
];

function normalizeLocation(location: string) {
  return location.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

const uppercaseAcronyms = new Set(["smiu", "iba", "ned", "ku", "fast"]);

function formatLocationTitleCase(location: string) {
  return location
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLowerCase();
      if (uppercaseAcronyms.has(lower)) return lower.toUpperCase();
      return word.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

const karachiCorridorHubs: Array<{ keywords: string[]; stops: [string, string, string] }> = [
  { keywords: ["smiu", "sindh madressatul islam"], stops: ["I.I. Chundrigar Road", "Shaheen Complex", "Hasrat Mohani Road"] },
  { keywords: ["numaish", "nomaish"], stops: ["Numaish Chowrangi", "M.A. Jinnah Road", "Guru Mandir"] },
  { keywords: ["fast", "nuces"], stops: ["Shah Latif Town", "National Highway", "Malir Halt"] },
  { keywords: ["iba"], stops: ["University Road", "Maskan Chowrangi", "KU Silver Jubilee Gate"] },
  { keywords: ["szabist"], stops: ["Clifton Block 5", "Boat Basin", "Teen Talwar"] },
  { keywords: ["kharadar", "tower"], stops: ["Tower", "Bolton Market", "M.A. Jinnah Road"] },
  { keywords: ["orangi"], stops: ["Banaras Chowk", "Metroville", "Qasba Colony"] },
  { keywords: ["garden"], stops: ["Soldier Bazaar", "Nishtar Road", "Numaish"] },
  { keywords: ["pidc", "saddar", "chundrigar", "chandigar"], stops: ["I.I. Chundrigar Road", "Shaheen Complex", "Arts Council"] },
  { keywords: ["gulshan"], stops: ["NIPA Chowrangi", "Hasan Square", "University Road"] },
  { keywords: ["clifton"], stops: ["Boat Basin", "Teen Talwar", "Seaview Road"] },
  { keywords: ["ned", "ku"], stops: ["Maskan Chowrangi", "Safoora Chowrangi", "University Road"] },
];

function getNearbyCorridorStops(rawLocation: string): [string, string, string] {
  const normalized = normalizeLocation(rawLocation);
  const matched = karachiCorridorHubs.find((hub) =>
    hub.keywords.some((keyword) => normalized.includes(keyword)),
  );
  if (matched) return matched.stops;

  const formatted = formatLocationTitleCase(rawLocation);
  return [`${formatted} Main Road`, `${formatted} Chowrangi`, formatted];
}

function getDemoPassengers(request: ActiveRideRequest): Passenger[] {
  const formattedPickup = formatLocationTitleCase(request.pickup);
  const formattedDestination = formatLocationTitleCase(request.destination);
  const pickupStops = getNearbyCorridorStops(request.pickup);
  const destinationStops = getNearbyCorridorStops(request.destination);

  const routes = [
    { pickup: pickupStops[0], destination: formattedDestination },
    { pickup: formattedPickup, destination: destinationStops[0] },
    { pickup: pickupStops[1], destination: destinationStops[1] },
  ];

  return demoProfiles.map((profile, index) => {
    const estimatedSplitFare = Math.round(profile.estimatedSoloFare / 2);
    return {
      ...profile,
      ...routes[index],
      estimatedSplitFare,
      savings: profile.estimatedSoloFare - estimatedSplitFare,
    };
  });
}

export function PassengerMatching({
  activeRequest,
  requestMessage,
}: PassengerMatchingProps) {
  const reduceMotion = useReducedMotion();
  const [searching, setSearching] = useState(Boolean(activeRequest && !requestMessage));
  const [noMatches, setNoMatches] = useState(false);
  const [selected, setSelected] = useState<Passenger | null>(null);
  const [sentPassenger, setSentPassenger] = useState<Passenger | null>(null);

  useEffect(() => {
    if (!activeRequest || requestMessage) {
      return;
    }

    const timer = window.setTimeout(() => setSearching(false), 1400);
    return () => window.clearTimeout(timer);
  }, [activeRequest, requestMessage]);

  const allPassengers = activeRequest ? getDemoPassengers(activeRequest) : [];
  const passengers = activeRequest?.passengerPreference === "Women only"
    ? allPassengers.filter((passenger) => passenger.gender === "woman")
    : allPassengers;

  function sendRequest(passenger: Passenger) {
    setSentPassenger(passenger);
    setSelected(null);
  }

  const approvalHref = (() => {
    const params = new URLSearchParams();
    if (activeRequest?.id) params.set("requestId", activeRequest.id);
    if (activeRequest?.pickup) params.set("pickup", formatLocationTitleCase(activeRequest.pickup));
    if (activeRequest?.destination) params.set("destination", formatLocationTitleCase(activeRequest.destination));
    if (sentPassenger) {
      params.set("rider", sentPassenger.name);
      params.set("tag", sentPassenger.communityTag);
    }
    const qs = params.toString();
    return qs ? `/ride-approval?${qs}` : "/ride-approval";
  })();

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
              Demo passenger match
            </p>
            <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">
              FIND YOUR MATCH.
            </h1>
          </div>
          <div className="border-2 border-ink bg-taxi-yellow px-4 py-3 text-sm font-black shadow-[4px_4px_0_#171717]">
            1 seat · 10 min max detour
          </div>
        </div>
      </motion.header>

      {searching ? (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid min-h-[360px] place-items-center border-[3px] border-ink bg-white shadow-[7px_7px_0_#171717]"
          aria-live="polite"
        >
          <div className="text-center">
            <motion.div
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
              className="mx-auto grid h-20 w-20 place-items-center border-[3px] border-ink border-r-taxi-yellow border-b-orange bg-cream text-2xl font-black"
              aria-hidden="true"
            >
              Z
            </motion.div>
            <p className="mt-5 text-2xl font-black uppercase">Searching Karachi routes</p>
            <p className="mt-2 text-sm font-bold">Demo matching in progress…</p>
          </div>
        </motion.section>
      ) : noMatches ? (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid min-h-[360px] place-items-center border-[3px] border-ink bg-white p-6 text-center shadow-[7px_7px_0_#171717]"
        >
          <div className="max-w-md">
            <div className="mx-auto grid h-20 w-20 place-items-center border-[3px] border-ink bg-taxi-yellow text-3xl font-black shadow-[5px_5px_0_#171717]">
              0
            </div>
            <h2 className="mt-6 text-4xl font-black uppercase">No matches yet</h2>
            <p className="mt-3 text-sm font-bold leading-6">
              This demo has no overlapping passenger within the 10-minute detour limit.
            </p>
            <button
              type="button"
              onClick={() => setNoMatches(false)}
              className="mt-6 min-h-12 border-[3px] border-ink bg-orange px-5 font-black text-white shadow-[5px_5px_0_#171717] active:translate-y-1 active:shadow-none"
            >
              Show demo matches
            </button>
          </div>
        </motion.section>
      ) : (
        <div>
          {sentPassenger && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="mb-6 border-[3px] border-ink bg-orange p-4 text-white shadow-[5px_5px_0_#171717]"
            >
              <p className="text-sm font-black uppercase">Join request sent to {sentPassenger.name}</p>
              <p className="mt-1 text-xs font-bold">
                Ready for final ride approval with {sentPassenger.name}.
              </p>
              <a
                href={approvalHref}
                className="mt-3 inline-flex min-h-10 items-center border-2 border-ink bg-taxi-yellow px-3 text-xs font-black text-ink shadow-[3px_3px_0_#171717]"
              >
                Continue to approval →
              </a>
            </motion.div>
          )}

          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p className="text-sm font-black">
              3 fictional passengers · maximum 2 riders
            </p>
            <button
              type="button"
              onClick={() => setNoMatches(true)}
              className="min-h-10 border-2 border-ink bg-white px-3 text-xs font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
            >
              Preview empty state
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {passengers.map((passenger, index) => (
              <motion.article
                key={passenger.name}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                className="border-[3px] border-ink bg-white shadow-[7px_7px_0_#171717]"
              >
                <div className="border-b-2 border-ink p-5">
                  <div className="flex items-center gap-4">
                    <div className={`grid h-16 w-16 shrink-0 place-items-center border-[3px] border-ink text-lg font-black ${passenger.color}`}>
                      {passenger.initials}
                    </div>
                    <div>
                      <p className="text-2xl font-black uppercase">{passenger.name}, {passenger.age}</p>
                      <p className="mt-1 text-xs font-black uppercase text-orange">{passenger.communityTag}</p>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="grid gap-3 text-sm font-bold">
                    <p><span className="text-ink/55">From:</span> {passenger.pickup}</p>
                    <p><span className="text-ink/55">To:</span> {passenger.destination}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-cream px-3 py-2 text-xs font-black">
                    <span>Est. Split Fare: PKR {passenger.estimatedSplitFare}</span>
                    <span className="border border-ink bg-[#DCFCE7] px-2 py-0.5 text-[#166534]">
                      Save PKR {passenger.savings}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="border-2 border-ink bg-taxi-yellow p-3">
                      <span className="block text-2xl font-black">{passenger.compatibility}%</span>
                      <span className="mt-1 block text-[10px] font-black uppercase">Route compatibility</span>
                    </div>
                    <div className="border-2 border-ink bg-cream p-3">
                      <span className="block text-2xl font-black">{passenger.detour} min</span>
                      <span className="mt-1 block text-[10px] font-black uppercase">Estimated detour</span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {passenger.badges.map((badge) => (
                      <span key={badge} className="border-2 border-ink bg-white px-2 py-1 text-[10px] font-black uppercase">
                        ✓ {badge}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setSelected(passenger)}
                      className="min-h-12 border-2 border-ink bg-white text-sm font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                    >
                      View Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => sendRequest(passenger)}
                      className="min-h-12 border-2 border-ink bg-orange text-sm font-black text-white shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                    >
                      Send Join Request
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-5" role="dialog" aria-modal="true" aria-label={`${selected.name} demo profile`}>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md border-[3px] border-ink bg-cream p-6 shadow-[8px_8px_0_#171717]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase text-orange">Fictional demo profile</p>
                <h2 className="mt-2 text-4xl font-black uppercase">{selected.name}, {selected.age}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close profile"
                className="grid h-10 w-10 shrink-0 place-items-center border-2 border-ink bg-white text-xl font-black"
              >
                ×
              </button>
            </div>
            <div className="mt-5 border-t-2 border-ink pt-4 text-sm font-bold leading-6">
              <p>{selected.pickup} → {selected.destination}</p>
              <p className="mt-2">Simulated route compatibility: {selected.compatibility}%</p>
              <p>Estimated detour: {selected.detour} minutes</p>
              <p className="mt-3 text-xs text-ink/70">
                Verification badges are demo labels only and do not guarantee safety.
              </p>
            </div>
            <button
              type="button"
              onClick={() => sendRequest(selected)}
              className="mt-5 min-h-12 w-full border-2 border-ink bg-orange px-4 font-black text-white shadow-[4px_4px_0_#171717] active:translate-y-1 active:shadow-none"
            >
              Send Join Request
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
