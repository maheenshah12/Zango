import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Container } from "@/components/Container";
import { BookRideForm } from "@/components/BookRideForm";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Book a Ride — Zango",
  description: "Book a simulated Zango ride.",
};

export default function BookRidePage() {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Booking navigation">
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
        <Suspense fallback={<div className="border-[3px] border-ink bg-white p-6 font-black">Loading booking form...</div>}>
          <BookRideContent />
        </Suspense>
      </Container>
    </main>
  );
}

async function BookRideContent() {
  await connection();
  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/sign-in?next=/book-ride");
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in?next=/book-ride");

  return <BookRideForm />;
}
