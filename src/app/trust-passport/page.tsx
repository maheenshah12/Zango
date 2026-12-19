import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { MembershipPassportStatus } from "@/components/MembershipPassportStatus";
import Link from "next/link";
import { Container } from "@/components/Container";
import { AccountNavigation } from "@/components/AccountNavigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Trust Passport — Zango",
  description: "View your Zango member verification profile.",
};

const checks = [
  { title: "Phone Verified", detail: "Mobile number confirmed", complete: true },
  { title: "Identity Verified", detail: "CNIC / ID check submitted", complete: true },
  { title: "NED Student Verification", detail: "NED University email / ID pending", complete: false },
  { title: "Verified Corporate ID", detail: "Optional workplace badge", complete: false },
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ZM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export default function TrustPassportPage() {
  const completed = checks.filter((check) => check.complete).length;
  const progress = Math.round((completed / checks.length) * 100);

  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Trust Passport navigation">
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
          <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Member verification profile</p>
          <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">TRUST PASSPORT.</h1>
        </header>

        <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
          <Suspense
            fallback={
              <section className="border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717]">
                <p className="text-sm font-black uppercase">Loading member profile...</p>
              </section>
            }
          >
            <PassportMemberCard completed={completed} progress={progress} />
          </Suspense>

          <section className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
            <h2 className="border-b-2 border-ink pb-4 text-3xl font-black uppercase">Verification checks</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {checks.map((check) => (
                <article key={check.title} className={`border-2 border-ink p-4 ${check.complete ? "bg-cream" : "bg-white"}`}>
                  <div className="flex items-start gap-3">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center border-2 border-ink text-sm font-black ${check.complete ? "bg-taxi-yellow" : "bg-ink text-white"}`}>
                      {check.complete ? "✓" : "—"}
                    </span>
                    <div>
                      <h3 className="font-black uppercase">{check.title}</h3>
                      <p className="mt-1 text-xs font-bold text-ink/65">{check.detail}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <p className="mt-5 border-t-2 border-ink pt-4 text-xs font-bold leading-5 text-ink/70">
              Verification badges describe profile information and do not guarantee safety.
            </p>
          </section>
        </div>
      </Container>
    </main>
  );
}

async function PassportMemberCard({
  progress,
}: {
  completed: number;
  progress: number;
}) {
  await connection();
  let displayName = "Zango Member";
  let hasStudentVerification = false;
  let hasCorporateVerification = false;
  let hasCnicVerification = false;

  const supabase = await getSupabaseServerClient();
  if (supabase) {
    const { data: authData } = await supabase.auth.getUser();
    if (authData.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", authData.user.id)
        .maybeSingle();

      const metadata = authData.user.user_metadata ?? {};
      const metadataName = typeof metadata.full_name === "string" ? metadata.full_name : "";
      const emailPrefix = authData.user.email ? authData.user.email.split("@")[0] : "";
      displayName = (profile?.full_name || metadataName || emailPrefix || "Zango Member").trim();

      hasStudentVerification = Boolean(metadata.student_id || metadata.university_email);
      hasCorporateVerification = Boolean(metadata.employee_id || metadata.company_email);
      hasCnicVerification = Boolean(metadata.cnic_number);
    }
  }

  const dynamicCompleted =
    2 +
    (hasStudentVerification ? 1 : 0) +
    (hasCorporateVerification ? 1 : 0);
  const dynamicProgress = Math.round((dynamicCompleted / checks.length) * 100);
  const finalProgress = Math.max(progress, dynamicProgress);
  const initials = getInitials(displayName);

  return (
    <section className="border-[3px] border-ink bg-taxi-yellow p-6 shadow-[7px_7px_0_#171717]">
      <div className="grid h-24 w-24 place-items-center rounded-full border-[3px] border-ink bg-cream text-3xl font-black">
        {initials}
      </div>
      <h2 className="mt-5 text-4xl font-black uppercase">{displayName}</h2>
      <p className="mt-2 text-sm font-black">Verified Zango Member</p>
      {(hasStudentVerification || hasCorporateVerification || hasCnicVerification) && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {hasStudentVerification && (
            <span className="border-2 border-ink bg-cream px-2 py-0.5 text-[10px] font-black uppercase">
              ✓ Student ID
            </span>
          )}
          {hasCorporateVerification && (
            <span className="border-2 border-ink bg-cream px-2 py-0.5 text-[10px] font-black uppercase">
              ✓ Corporate ID
            </span>
          )}
          {hasCnicVerification && (
            <span className="border-2 border-ink bg-cream px-2 py-0.5 text-[10px] font-black uppercase">
              ✓ CNIC
            </span>
          )}
        </div>
      )}

      <MembershipPassportStatus />

      <div className="mt-6 border-t-2 border-ink pt-5">
        <div className="flex items-end justify-between">
          <p className="text-sm font-black uppercase">Profile progress</p>
          <p className="text-3xl font-black">{finalProgress}%</p>
        </div>
        <div className="mt-3 h-5 border-2 border-ink bg-white">
          <div className="h-full bg-orange" style={{ width: `${finalProgress}%` }} />
        </div>
      </div>
    </section>
  );
}
