import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Container } from "@/components/Container";
import { AccountNavigation } from "@/components/AccountNavigation";
import { MembershipApplication } from "@/components/MembershipApplication";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getMembershipApplication } from "@/lib/supabase/membership";

export const instant = false;

export const metadata: Metadata = {
  title: "Membership — Zango",
  description: "Apply for Zango membership and review your application status.",
};

export default function MembershipPage({
  searchParams,
}: {
  searchParams: Promise<{ required?: string }>;
}) {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Membership navigation">
        <Container className="flex min-h-20 items-center justify-between gap-4 py-4">
          <Link href="/" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717] transition-transform group-hover:rotate-3">Z</span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">ZANGO</span>
          </Link>
          <AccountNavigation />
        </Container>
      </nav>

      <Container className="py-8 sm:py-12 lg:py-16">
        <Suspense fallback={<MembershipFallback />}>
          <MembershipContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </main>
  );
}

function MembershipFallback() {
  return (
    <section
      role="status"
      aria-label="Loading membership"
      className="mx-auto max-w-3xl border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717] sm:p-8"
    >
      <p className="text-xs font-black uppercase tracking-[0.14em]">Zango member pass</p>
      <h1 className="mt-3 text-4xl font-black uppercase sm:text-5xl">Loading membership...</h1>
    </section>
  );
}

async function MembershipContent({
  searchParams,
}: {
  searchParams: Promise<{ required?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/sign-in?next=/membership");
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in?next=/membership");

  const membership = await getMembershipApplication(supabase, data.user.id);
  const institution = membership.kind === "loaded" ? membership.application?.institution ?? "" : "";
  const isActiveMember =
    membership.kind === "loaded" && membership.application?.status === "ACTIVE";

  return (
    <>
      {isActiveMember ? (
        <section className="mx-auto max-w-3xl border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717] sm:p-8" role="status">
          <p className="text-xs font-black uppercase tracking-[0.14em]">Membership status</p>
          <h1 className="mt-3 text-4xl font-black uppercase sm:text-5xl">Your Member Pass is Active.</h1>
          <p className="mt-4 max-w-2xl text-sm font-bold leading-6">
            Membership is active for this signed-in account. Identity, student, and workplace verification are separate and are not included with membership.
          </p>
          {institution && (
            <p className="mt-4 border-t-2 border-ink pt-3 text-sm font-black uppercase">
              Community · {institution}
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/split-ride" className="inline-flex min-h-12 items-center border-[3px] border-ink bg-white px-5 font-black shadow-[4px_4px_0_#171717]">
              Continue to Split a Ride →
            </Link>
            <Link href="/trust-passport" className="inline-flex min-h-12 items-center border-2 border-ink bg-cream px-4 font-black">
              View Trust Passport →
            </Link>
          </div>
        </section>
      ) : membership.kind === "unavailable" ? (
        <section className="mx-auto max-w-3xl border-[3px] border-ink bg-[#FFE8DD] p-6 shadow-[7px_7px_0_#171717] sm:p-8" role="alert">
          <p className="text-xs font-black uppercase tracking-[0.14em] text-orange">Membership status unavailable</p>
          <h1 className="mt-3 text-4xl font-black uppercase sm:text-5xl">We can’t load your Member Pass.</h1>
          <p className="mt-4 max-w-2xl text-sm font-bold leading-6">
            The membership record could not be checked. The application form is hidden until Zango can confirm whether this account already has an active membership.
          </p>
        </section>
      ) : (
        <MembershipApplication
          splitRideRequired={params.required === "split-ride"}
        />
      )}
    </>
  );
}
