import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Container } from "@/components/Container";
import { PassengerMatching, type ActiveRideRequest } from "@/components/PassengerMatching";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Find a Match — Zango",
  description: "Review route-aware demo matches for your saved Zango shared ride.",
};

type MatchingSearchParams = {
  requestId?: string | string[];
};

const requestIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function MatchingPage({
  searchParams,
}: {
  searchParams: Promise<MatchingSearchParams>;
}) {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Matching navigation">
        <Container className="flex h-20 items-center justify-between">
          <Link href="/" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717] transition-transform group-hover:rotate-3">
              Z
            </span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">
              ZANGO
            </span>
          </Link>
          <Link
            href="/split-ride"
            className="border-2 border-ink bg-white px-4 py-2.5 text-sm font-black shadow-[3px_3px_0_#171717] transition-all hover:-translate-y-0.5 hover:bg-taxi-yellow active:translate-y-0.5 active:shadow-none"
          >
            ← Edit request
          </Link>
        </Container>
      </nav>

      <Container className="py-8 sm:py-12 lg:py-16">
        <Suspense fallback={<MatchingFallback />}>
          <MatchingContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}

function MatchingFallback() {
  return (
    <section
      role="status"
      aria-label="Loading saved ride request"
      className="mx-auto max-w-3xl border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717] sm:p-8"
    >
      <p className="text-xs font-black uppercase tracking-[0.14em]">Zango matching</p>
      <h1 className="mt-3 text-4xl font-black uppercase sm:text-5xl">Loading your route...</h1>
    </section>
  );
}

async function MatchingContent({
  searchParams,
}: {
  searchParams: Promise<MatchingSearchParams>;
}) {
  await connection();
  const params = await searchParams;
  const hasRequestId = params.requestId !== undefined;
  const requestId = typeof params.requestId === "string" ? params.requestId.trim() : "";

  if (hasRequestId && (!requestId || !requestIdPattern.test(requestId))) {
    return (
      <PassengerMatching
        activeRequest={null}
        requestMessage="The request link is invalid. Return to Split a Ride and submit a request to find demo matches."
      />
    );
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return (
      <PassengerMatching
        activeRequest={null}
        requestMessage="Saved ride requests are unavailable because Supabase is not configured."
      />
    );
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Unable to authenticate for matching:", authError.message);
    return (
      <PassengerMatching
        activeRequest={null}
        requestMessage="Your account could not be verified. Please try again."
      />
    );
  }
  if (!authData.user) {
    const intendedPath = requestId
      ? `/matching?requestId=${encodeURIComponent(requestId)}`
      : "/matching";
    redirect(`/sign-in?next=${encodeURIComponent(intendedPath)}`);
  }

  const requestResult = requestId
    ? await supabase
        .from("shared_ride_requests")
        .select("id, pickup, destination, departure_at, passenger_preference")
        .eq("user_id", authData.user.id)
        .eq("id", requestId)
        .maybeSingle()
    : await supabase
        .from("shared_ride_requests")
        .select("id, pickup, destination, departure_at, passenger_preference")
        .eq("user_id", authData.user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

  if (requestResult.error) {
    console.error("Unable to load the active shared-ride request:", requestResult.error.message);
    return (
      <PassengerMatching
        activeRequest={null}
        requestMessage="Your saved ride request could not be loaded. Please try again."
      />
    );
  }

  if (!requestResult.data) {
    return (
      <PassengerMatching
        activeRequest={null}
        requestMessage={requestId
          ? "That saved request was not found for your account."
          : "No saved shared-ride request was found. Submit a request to see route-aware demo matches."}
      />
    );
  }

  const savedRequest = requestResult.data;
  const activeRequest: ActiveRideRequest = {
    id: savedRequest.id,
    pickup: savedRequest.pickup,
    destination: savedRequest.destination,
    departureLabel: new Intl.DateTimeFormat("en-PK", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Karachi",
    }).format(new Date(savedRequest.departure_at)),
    passengerPreference: savedRequest.passenger_preference,
  };

  return <PassengerMatching activeRequest={activeRequest} />;
}
