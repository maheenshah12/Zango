import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Container } from "@/components/Container";
import { SplitRideForm } from "@/components/SplitRideForm";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getMembershipApplication } from "@/lib/supabase/membership";

export const instant = false;

export const metadata: Metadata = {
  title: "Split a Ride — Zango",
  description: "Create a simulated Zango shared ride request.",
};

export default function SplitRidePage() {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Split ride navigation">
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
            href="/"
            className="border-2 border-ink bg-white px-4 py-2.5 text-sm font-black shadow-[3px_3px_0_#171717] transition-all hover:-translate-y-0.5 hover:bg-taxi-yellow active:translate-y-0.5 active:shadow-none"
          >
            ← Home
          </Link>
        </Container>
      </nav>

      <Container className="py-8 sm:py-12 lg:py-16">
        <Suspense fallback={<SplitRideFallback />}>
          <SplitRideContent />
        </Suspense>
      </Container>
    </main>
  );
}

function SplitRideFallback() {
  return (
    <section
      role="status"
      aria-label="Loading split ride form"
      className="mx-auto max-w-3xl border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717] sm:p-8"
    >
      <p className="text-xs font-black uppercase tracking-[0.14em]">Zango split ride</p>
      <h1 className="mt-3 text-4xl font-black uppercase sm:text-5xl">Loading your ride form...</h1>
    </section>
  );
}

async function SplitRideContent() {
  await connection();
  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/sign-in?next=/split-ride");
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in?next=/split-ride");

  const membership = await getMembershipApplication(supabase, data.user.id);
  if (membership.kind === "loaded" && membership.application?.status !== "ACTIVE") {
    redirect("/membership?required=split-ride");
  }

  return membership.kind === "unavailable" ? (
    <section className="mx-auto max-w-3xl border-[3px] border-ink bg-white p-6 shadow-[7px_7px_0_#171717] sm:p-8">
      <p className="text-sm font-black uppercase tracking-[0.16em] text-orange">Membership required</p>
      <h1 className="mt-3 text-4xl font-black uppercase sm:text-5xl">Shared rides are unavailable.</h1>
      <p className="mt-4 max-w-2xl text-sm font-bold leading-6">
        Zango could not verify your membership status. The membership database setup may be incomplete.
        No shared-ride request can be submitted until your active membership can be confirmed.
      </p>
      <Link
        href="/membership?required=split-ride"
        className="mt-6 inline-flex min-h-14 items-center border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[4px_4px_0_#171717]"
      >
        VIEW MEMBERSHIP STATUS →
      </Link>
    </section>
  ) : (
    <SplitRideForm />
  );
}
