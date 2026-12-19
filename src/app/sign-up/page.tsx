import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { SignUpForm } from "@/components/SignUpForm";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = { title: "Sign Up — Zango", description: "Zango email registration." };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") ? params.next : "/dashboard";
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user) redirect(next);
  }

  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Sign up navigation">
        <Container className="flex h-20 items-center justify-between">
          <Link href="/" className="group flex items-center gap-2" aria-label="Zango home">
            <span className="grid h-10 w-10 -rotate-3 place-items-center border-2 border-ink bg-taxi-yellow text-xl font-black shadow-[3px_3px_0_#171717]">Z</span>
            <span className="font-[family-name:var(--font-display)] text-2xl font-black tracking-[-0.06em]">ZANGO</span>
          </Link>
          <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className="border-2 border-ink bg-white px-4 py-2.5 text-sm font-black shadow-[3px_3px_0_#171717]">Sign In</Link>
        </Container>
      </nav>
      <Container className="grid min-h-[calc(100vh-5rem)] items-center py-10">
        <div className="mx-auto w-full max-w-xl">
          <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Create your Zango account</p>
          <h1 className="mb-8 text-[clamp(3.25rem,9vw,6.5rem)] font-black uppercase leading-[0.82]">SIGN UP.</h1>
          <SignUpForm nextDestination={next} />
        </div>
      </Container>
    </main>
  );
}
