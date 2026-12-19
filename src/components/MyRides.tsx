"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type RideBookingRecord = {
  id: string;
  pickup: string;
  destination: string;
  rideType: string;
  estimatedFare: number;
  status: string;
  createdAt: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-PK", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function mapStatusLabel(status: string): "Upcoming" | "Completed" | "Cancelled" {
  if (status === "COMPLETED") return "Completed";
  if (status === "CANCELLED") return "Cancelled";
  return "Upcoming";
}

export function MyRides({
  initialBookings,
  initialError = "",
}: {
  initialBookings: RideBookingRecord[];
  initialError?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [bookings, setBookings] = useState<RideBookingRecord[]>(initialBookings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const sections = ["Upcoming", "Completed", "Cancelled"] as const;

  useEffect(() => {
    let active = true;

    async function refreshBookings() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;

      setLoading(true);
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (!authData.user || !active) return;

        const { data: rows, error: fetchError } = await supabase
          .from("ride_bookings")
          .select("id, pickup, destination, ride_type, estimated_fare, status, created_at")
          .eq("user_id", authData.user.id)
          .order("created_at", { ascending: false });

        if (!active) return;
        if (fetchError) {
          console.error("Unable to refresh ride bookings:", fetchError.message);
          setError("Unable to load your ride bookings right now.");
          return;
        }

        setError("");
        setBookings(
          (rows ?? []).map((row) => ({
            id: row.id,
            pickup: row.pickup,
            destination: row.destination,
            rideType: row.ride_type,
            estimatedFare: row.estimated_fare,
            status: row.status,
            createdAt: row.created_at,
          })),
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    refreshBookings();
    return () => {
      active = false;
    };
  }, []);

  const rides = bookings.map((booking) => ({
    id: booking.id.slice(0, 8).toUpperCase(),
    status: mapStatusLabel(booking.status),
    date: dateFormatter.format(new Date(booking.createdAt)),
    pickup: booking.pickup,
    destination: booking.destination,
    fare: booking.estimatedFare,
    passenger: `${booking.rideType} ride`,
  }));

  return (
    <div>
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="mb-8 border-b-2 border-ink pb-6"
      >
        <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Your ride history</p>
        <h1 className="text-[clamp(3.5rem,9vw,7.5rem)] font-black uppercase leading-[0.82]">MY RIDES.</h1>
      </motion.header>

      {error ? (
        <section role="alert" className="border-[3px] border-ink bg-orange p-6 text-white shadow-[7px_7px_0_#171717] sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.16em]">Bookings unavailable</p>
          <h2 className="mt-3 text-3xl font-black uppercase">{error}</h2>
          <p className="mt-3 text-sm font-bold leading-6">
            Check your connection or database setup and refresh the page.
          </p>
        </section>
      ) : loading && rides.length === 0 ? (
        <section role="status" className="border-[3px] border-ink bg-white p-6 font-black shadow-[7px_7px_0_#171717]">
          Loading your rides...
        </section>
      ) : rides.length === 0 ? (
        <section className="border-[3px] border-ink bg-white p-6 shadow-[7px_7px_0_#171717] sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">No rides yet</p>
          <h2 className="mt-3 text-3xl font-black uppercase">You have no saved bookings.</h2>
          <p className="mt-3 max-w-xl text-sm font-bold leading-6 text-ink/75">
            Book a solo ride or submit a shared-ride request to see your upcoming and past trips here.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/book-ride"
              className="inline-flex min-h-12 items-center border-[3px] border-ink bg-taxi-yellow px-5 text-sm font-black shadow-[4px_4px_0_#171717]"
            >
              Book a Ride →
            </Link>
            <Link
              href="/split-ride"
              className="inline-flex min-h-12 items-center border-[3px] border-ink bg-orange px-5 text-sm font-black text-white shadow-[4px_4px_0_#171717]"
            >
              Split a Ride →
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid gap-8">
        {sections.map((section, sectionIndex) => {
          const sectionRides = rides.filter((ride) => ride.status === section);
          return (
            <motion.section
              key={section}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: sectionIndex * 0.08 }}
              aria-labelledby={`rides-${section.toLowerCase()}`}
            >
              <div className="mb-4 flex items-center justify-between border-b-2 border-ink pb-3">
                <h2 id={`rides-${section.toLowerCase()}`} className="text-3xl font-black uppercase">{section}</h2>
                <span className="border-2 border-ink bg-taxi-yellow px-2 py-1 text-xs font-black">{sectionRides.length}</span>
              </div>

              {sectionRides.length ? (
                <div className="grid gap-4 lg:grid-cols-2">
                  {sectionRides.map((ride) => (
                    <article key={ride.id} className="border-[3px] border-ink bg-white p-5 shadow-[6px_6px_0_#171717]">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-ink pb-4">
                        <div>
                          <p className="text-xs font-black uppercase text-orange">Demo ride · {ride.id}</p>
                          <p className="mt-2 text-lg font-black">{ride.date}</p>
                        </div>
                        <span className={`border-2 border-ink px-3 py-1 text-xs font-black uppercase ${ride.status === "Upcoming" ? "bg-taxi-yellow" : ride.status === "Completed" ? "bg-white" : "bg-orange text-white"}`}>
                          {ride.status}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-2 text-sm font-bold">
                        <p><span className="text-ink/55">Pickup:</span> {ride.pickup}</p>
                        <p><span className="text-ink/55">Destination:</span> {ride.destination}</p>
                      </div>
                      <div className="mt-5 flex items-center justify-between gap-4">
                        <p className="text-2xl font-black">PKR {ride.fare}</p>
                        <Link
                          href={`/my-rides/${ride.id}`}
                          className="inline-flex min-h-11 items-center border-2 border-ink bg-taxi-yellow px-4 text-sm font-black shadow-[3px_3px_0_#171717] active:translate-y-1 active:shadow-none"
                        >
                          View Details →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="border-2 border-ink bg-cream p-5 text-sm font-bold">No demo rides in this section.</p>
              )}
            </motion.section>
          );
        })}
      </div>
      )}
    </div>
  );
}
