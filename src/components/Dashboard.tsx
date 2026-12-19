import Link from "next/link";

export type SavedRideRequest = {
  id: string;
  pickup: string;
  destination: string;
  departure_at: string;
  status: string;
};

type DashboardProps = {
  user: { name: string; email: string } | null;
  membershipStatus: string;
  savedRequests: SavedRideRequest[] | null;
  authUnavailable: boolean;
};

export function Dashboard({
  user,
  membershipStatus,
  savedRequests,
  authUnavailable,
}: DashboardProps) {
  if (!user) {
    return (
      <section className="mx-auto max-w-xl border-[3px] border-ink bg-white p-6 text-center shadow-[7px_7px_0_#171717]">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">Zango account</p>
        <h1 className="mt-3 text-5xl font-black uppercase">
          {authUnavailable ? "ACCOUNT UNAVAILABLE." : "SIGN IN TO VIEW."}
        </h1>
        <p className="mt-4 text-sm font-bold">
          {authUnavailable
            ? "We couldn’t load your account right now. Try again shortly."
            : "Sign in to view your account and saved ride requests."}
        </p>
        <Link href="/sign-in" className="mt-6 inline-flex min-h-12 items-center border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[4px_4px_0_#171717]">
          Sign In →
        </Link>
      </section>
    );
  }

  return (
    <div>
      <header className="mb-8 border-b-2 border-ink pb-6">
        <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Your Zango account</p>
        <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">
          WELCOME, {user.name.toUpperCase()}.
        </h1>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1fr]">
        <section className="border-[3px] border-ink bg-taxi-yellow p-5 shadow-[6px_6px_0_#171717]">
          <p className="text-xs font-black uppercase">Profile</p>
          <p className="mt-3 break-words text-2xl font-black">{user.name}</p>
          {user.email && <p className="mt-2 break-all text-sm font-bold">{user.email}</p>}
          <Link href="/profile" className="mt-4 inline-flex min-h-10 items-center border-2 border-ink bg-white px-3 text-xs font-black">
            My Profile →
          </Link>
        </section>

        <section className="border-[3px] border-ink bg-white p-5 shadow-[6px_6px_0_#171717]">
          <p className="text-xs font-black uppercase text-orange">Membership</p>
          <p className="mt-3 text-2xl font-black uppercase">{membershipStatus}</p>
          <Link href="/membership" className="mt-4 inline-flex min-h-10 items-center border-2 border-ink bg-cream px-3 text-xs font-black">
            {membershipStatus.trim().toUpperCase() === "NOT APPLIED"
              ? "Activate Membership →"
              : "View Membership →"}
          </Link>
        </section>

        <section className="border-[3px] border-ink bg-orange p-5 text-white shadow-[6px_6px_0_#171717]">
          <p className="text-xs font-black uppercase">Trust Passport</p>
          <p className="mt-3 text-lg font-black uppercase">Verification is separate from membership.</p>
          <Link href="/trust-passport" className="mt-4 inline-flex min-h-10 items-center border-2 border-ink bg-white px-3 text-xs font-black text-ink">
            View Passport →
          </Link>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.72fr]">
        <section className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
          <h2 className="border-b-2 border-ink pb-4 text-3xl font-black uppercase">Saved shared-ride requests</h2>

          {savedRequests === null ? (
            <p role="alert" className="mt-5 border-l-4 border-orange bg-[#FFE8DD] px-4 py-3 text-sm font-bold">
              Saved ride requests could not be loaded. Please refresh and try again.
            </p>
          ) : savedRequests.length > 0 ? (
            <div className="mt-5 grid gap-4">
              {savedRequests.map((request) => (
                <article key={request.id} className="border-2 border-ink bg-cream p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="text-xs font-black uppercase text-orange">
                      Request · {request.id.slice(0, 8).toUpperCase()}
                    </p>
                    <span className="border-2 border-ink bg-taxi-yellow px-2 py-1 text-xs font-black uppercase">
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-3 break-words text-lg font-black">
                    {request.pickup} <span className="text-orange">→</span> {request.destination}
                  </p>
                  <p className="mt-2 text-sm font-bold">
                    Departure: {new Date(request.departure_at).toLocaleString("en-PK", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Karachi",
                    })}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-5 border-2 border-ink bg-cream p-5">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-orange">Your first ride starts here</p>
              <h3 className="mt-2 text-2xl font-black uppercase">No saved ride requests yet.</h3>
              <p className="mt-3 text-sm font-bold leading-6">
                Plan a solo ride or submit a shared-ride request. Only requests saved to your account appear here.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/book-ride" className="inline-flex min-h-12 items-center border-[3px] border-ink bg-taxi-yellow px-4 text-sm font-black shadow-[3px_3px_0_#171717]">
                  Book a Ride →
                </Link>
                <Link href="/split-ride" className="inline-flex min-h-12 items-center border-[3px] border-ink bg-orange px-4 text-sm font-black text-white shadow-[3px_3px_0_#171717]">
                  Split a Ride →
                </Link>
              </div>
            </div>
          )}
        </section>

        <aside className="grid content-start gap-4">
          <Link href="/book-ride" className="flex min-h-16 items-center justify-between border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[5px_5px_0_#171717]">
            Book a Ride <span>→</span>
          </Link>
          <Link href="/split-ride" className="flex min-h-16 items-center justify-between border-[3px] border-ink bg-orange px-5 font-black text-white shadow-[5px_5px_0_#171717]">
            Split a Ride <span>→</span>
          </Link>
          <Link href="/my-rides" className="flex min-h-12 items-center justify-between border-2 border-ink bg-white px-4 font-black">
            My Rides <span>→</span>
          </Link>
        </aside>
      </div>
    </div>
  );
}
