import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Container } from "@/components/Container";
import { AccountNavigation } from "@/components/AccountNavigation";
import { MyRides, type RideBookingRecord } from "@/components/MyRides";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "My Rides — Zango",
  description: "View your Zango ride bookings.",
};

export default function MyRidesPage() {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="My rides navigation">
        <Container className="flex min-h-20 items-center justify-between gap-4 py-4">
          <Link href="/" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717] transition-transform group-hover:rotate-3">Z</span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">ZANGO</span>
          </Link>
          <AccountNavigation />
        </Container>
      </nav>
      <Container className="py-8 sm:py-12 lg:py-16">
        <Suspense fallback={<div className="border-[3px] border-ink bg-white p-6 font-black">Loading your rides...</div>}>
          <MyRidesContent />
        </Suspense>
      </Container>
    </main>
  );
}

async function MyRidesContent() {
  await connection();
  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/sign-in?next=/my-rides");

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) redirect("/sign-in?next=/my-rides");

  const { data: rows, error } = await supabase
    .from("ride_bookings")
    .select("id, pickup, destination, ride_type, estimated_fare, status, created_at")
    .eq("user_id", authData.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load ride bookings:", error.message);
  }

  const bookings: RideBookingRecord[] = (rows ?? []).map((row) => ({
    id: row.id,
    pickup: row.pickup,
    destination: row.destination,
    rideType: row.ride_type,
    estimatedFare: row.estimated_fare,
    status: row.status,
    createdAt: row.created_at,
  }));

  return <MyRides initialBookings={bookings} initialError={error ? "Unable to load your ride bookings right now." : ""} />;
}
