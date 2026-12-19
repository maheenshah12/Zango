import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Container } from "@/components/Container";
import { AccountNavigation } from "@/components/AccountNavigation";
import { ProfileEditor, type ProfileData } from "@/components/ProfileEditor";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const instant = false;

export const metadata: Metadata = {
  title: "Profile — Zango",
  description: "View and update your Zango account profile.",
};

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Profile navigation">
        <Container className="flex min-h-20 items-center justify-between gap-4 py-4">
          <Link href="/" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717] transition-transform group-hover:rotate-3">Z</span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">ZANGO</span>
          </Link>
          <AccountNavigation />
        </Container>
      </nav>

      <Container className="py-8 sm:py-12 lg:py-16">
        <header className="mb-8 border-b-2 border-ink pb-6">
          <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Your account profile</p>
          <h1 className="text-[clamp(3.5rem,9vw,7.5rem)] font-black uppercase leading-[0.82]">MY PROFILE.</h1>
        </header>
        <Suspense fallback={<div className="border-[3px] border-ink bg-white p-6 font-black">Loading profile...</div>}>
          <ProfileContent />
        </Suspense>
      </Container>
    </main>
  );
}

async function ProfileContent() {
  await connection();
  const supabase = await getSupabaseServerClient();
  if (!supabase) redirect("/sign-in?next=/profile");

  const { data, error } = await supabase.auth.getUser();
  if (error) {
    console.error("Unable to load profile account:", error.message);
    redirect("/sign-in?next=/profile");
  }
  if (!data.user) redirect("/sign-in?next=/profile");

  const metadata = data.user.user_metadata;
  const age = metadata.age;
  const preference = metadata.gender_preference;
  const initialProfile: ProfileData = {
    fullName: typeof metadata.full_name === "string" ? metadata.full_name : "",
    email: data.user.email ?? "",
    age: typeof age === "number" || typeof age === "string" ? String(age) : "",
    phone: typeof metadata.phone === "string" ? metadata.phone : "",
    preference: preference === "Anyone" || preference === "Women only" ? preference : "",
  };

  return <ProfileEditor initialProfile={initialProfile} />;
}
