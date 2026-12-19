import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { Container } from "@/components/Container";
import { AccountNavigation } from "@/components/AccountNavigation";
import { Dashboard, type SavedRideRequest } from "@/components/Dashboard";
import { getMembershipApplication } from "@/lib/supabase/membership";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = { title: "Dashboard — Zango", description: "Your Zango account and saved ride requests." };

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Dashboard navigation">
        <Container className="flex min-h-20 items-center justify-between gap-4 py-4">
          <Link href="/" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717]">Z</span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">ZANGO</span>
          </Link>
          <AccountNavigation />
        </Container>
      </nav>
      <Container className="py-8 sm:py-12 lg:py-16">
        <Suspense fallback={<DashboardFallback />}>
          <DashboardContent />
        </Suspense>
      </Container>
    </main>
  );
}

function DashboardFallback() {
  return (
    <section
      role="status"
      aria-label="Loading dashboard"
      className="mx-auto max-w-3xl border-[3px] border-ink bg-white p-6 shadow-[7px_7px_0_#171717] sm:p-8"
    >
      <p className="text-sm font-black uppercase tracking-[0.16em] text-orange">Your Zango account</p>
      <h1 className="mt-3 text-4xl font-black uppercase">Loading your dashboard...</h1>
    </section>
  );
}

async function DashboardContent() {
  await io();

  const supabase = await getSupabaseServerClient();
  let user: { name: string; email: string } | null = null;
  let membershipStatus = "Not applied";
  let savedRequests: SavedRideRequest[] | null = [];
  let authUnavailable = false;

  if (!supabase) {
    authUnavailable = true;
    savedRequests = null;
    membershipStatus = "Unavailable";
  } else {
    const { data, error } = await supabase.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError") {
      console.error("Unable to load Dashboard account:", error.message);
      authUnavailable = true;
      savedRequests = null;
      membershipStatus = "Unavailable";
    } else if (data.user) {
      const email = data.user.email ?? "";
      const metadataName = data.user.user_metadata.full_name;
      user = {
        name: typeof metadataName === "string" && metadataName.trim()
          ? metadataName.trim()
          : email || "Zango account",
        email,
      };

      const membership = await getMembershipApplication(supabase, data.user.id);
      membershipStatus = membership.kind === "loaded"
        ? membership.application?.status ?? "Not applied"
        : "Unavailable";

      const { data: rideRows, error: ridesError } = await supabase
        .from("shared_ride_requests")
        .select("id, pickup, destination, departure_at, status")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });

      if (ridesError) {
        console.error("Unable to load Dashboard shared-ride requests:", ridesError.message);
        savedRequests = null;
      } else {
        savedRequests = rideRows ?? [];
      }
    }
  }

  return (
    <Dashboard
      user={user}
      membershipStatus={membershipStatus}
      savedRequests={savedRequests}
      authUnavailable={authUnavailable}
    />
  );
}
