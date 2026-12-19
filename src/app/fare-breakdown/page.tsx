import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { FareBreakdown } from "@/components/FareBreakdown";

export const metadata: Metadata = {
  title: "Fare Breakdown — Zango",
  description: "Review a simulated Zango shared ride fare.",
};

export default function FareBreakdownPage() {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Fare navigation">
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
            href="/ride-approval"
            className="border-2 border-ink bg-white px-4 py-2.5 text-sm font-black shadow-[3px_3px_0_#171717] transition-all hover:-translate-y-0.5 hover:bg-taxi-yellow active:translate-y-0.5 active:shadow-none"
          >
            ← Approval
          </Link>
        </Container>
      </nav>

      <Container className="py-8 sm:py-12 lg:py-16">
        <Suspense fallback={<div className="border-[3px] border-ink bg-white p-6 font-black">Loading fare breakdown...</div>}>
          <FareBreakdown />
        </Suspense>
      </Container>
    </main>
  );
}
