import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { AccountNavigation } from "@/components/AccountNavigation";
import { MembershipApplicationReview } from "@/components/MembershipApplicationReview";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getMembershipApplication } from "@/lib/supabase/membership";

export const instant = false;

export const metadata: Metadata = {
  title: "Membership Application — Zango",
  description: "Review and submit your Zango membership application.",
};

export default async function MembershipApplicationPage() {
  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/sign-in?next=/membership/application");
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/sign-in?next=/membership/application");

  const membership = await getMembershipApplication(supabase, data.user.id);
  const status = membership.kind === "loaded" ? membership.application?.status ?? null : null;

  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Membership application navigation">
        <Container className="flex min-h-20 items-center justify-between gap-4 py-4">
          <Link href="/" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717]">Z</span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">ZANGO</span>
          </Link>
          <AccountNavigation />
        </Container>
      </nav>

      <Container className="py-8 sm:py-12 lg:py-16">
        <MembershipApplicationReview
          status={status}
          statusUnavailable={membership.kind === "unavailable"}
        />
      </Container>
    </main>
  );
}
