import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { AccountNavigation } from "@/components/AccountNavigation";

export const metadata: Metadata = {
  title: "Ride Details — Zango",
  description: "View a fictional Zango ride detail.",
};

export function generateStaticParams() {
  return [
    { rideId: "ZNG-26-KHI-118" },
    { rideId: "ZNG-26-KHI-092" },
    { rideId: "ZNG-26-KHI-071" },
  ];
}

export default async function RideDetailsPage({ params }: { params: Promise<{ rideId: string }> }) {
  const { rideId } = await params;
  const rideDetails = {
    "ZNG-26-KHI-118": { status: "Upcoming", pickup: "Clifton, Block 2", destination: "Gulshan-e-Iqbal", passengerA: 644, passengerB: 505, total: 1149, passengerBName: "Areeba" },
    "ZNG-26-KHI-092": { status: "Completed", pickup: "Boat Basin", destination: "NED University", passengerA: 480, passengerB: 430, total: 910, passengerBName: "Sana" },
    "ZNG-26-KHI-071": { status: "Cancelled", pickup: "Malir Halt", destination: "KDA Scheme 1", passengerA: 520, passengerB: 470, total: 990, passengerBName: "Hamza" },
  } as const;
  const ride = rideDetails[rideId as keyof typeof rideDetails] ?? rideDetails["ZNG-26-KHI-118"];

  return (
    <main className="min-h-screen bg-cream text-ink">
      <nav className="border-b-2 border-ink bg-cream" aria-label="Ride details navigation">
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
          <p className="mb-3 text-sm font-black uppercase tracking-[0.18em] text-orange">Fictional ride detail</p>
          <h1 className="text-[clamp(3.25rem,8vw,7rem)] font-black uppercase leading-[0.82]">RIDE DETAILS.</h1>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_0.72fr]">
          <section className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717] sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-5">
              <div>
                <p className="text-xs font-black uppercase text-orange">Ride reference</p>
                <p className="mt-2 text-2xl font-black">{rideId}</p>
              </div>
              <span className={`border-2 border-ink px-3 py-1 text-xs font-black uppercase ${ride.status === "Upcoming" ? "bg-taxi-yellow" : ride.status === "Completed" ? "bg-white" : "bg-orange text-white"}`}>{ride.status}</span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="border-2 border-ink bg-cream p-4">
                <p className="text-xs font-black uppercase text-ink/55">Pickup</p>
                <p className="mt-2 text-lg font-black">{ride.pickup}</p>
              </div>
              <div className="border-2 border-ink bg-cream p-4">
                <p className="text-xs font-black uppercase text-ink/55">Destination</p>
                <p className="mt-2 text-lg font-black">{ride.destination}</p>
              </div>
            </div>

            <div className="mt-6 border-t-2 border-ink pt-5">
              <h2 className="text-2xl font-black uppercase">Passengers</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="border-2 border-ink bg-taxi-yellow p-4">
                  <p className="font-black uppercase">Passenger A · You</p>
                  <p className="mt-2 text-xs font-black">Individual fare: PKR {ride.passengerA}</p>
                </div>
                <div className="border-2 border-ink bg-orange p-4 text-white">
                  <p className="font-black uppercase">Passenger B · {ride.passengerBName}</p>
                  <p className="mt-2 text-xs font-black">Individual fare: PKR {ride.passengerB}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t-2 border-ink pt-5">
              <h2 className="text-2xl font-black uppercase">Fare breakdown</h2>
              <div className="mt-4 grid gap-2 text-sm font-bold">
                <p>Distance contribution: PKR 1,023</p>
                <p>Detour contribution: PKR 126</p>
                <p className="border-t-2 border-ink pt-3 text-lg font-black">Total demo fare: PKR {ride.total}</p>
              </div>
            </div>
          </section>

          <aside className="grid content-start gap-5">
            <div className="border-[3px] border-ink bg-white p-5 shadow-[7px_7px_0_#171717]">
              <p className="text-xs font-black uppercase text-orange">Fictional driver</p>
              <h2 className="mt-2 text-3xl font-black uppercase">Imran Raza</h2>
              <p className="mt-3 text-sm font-bold">Yellow sedan · 2022</p>
              <p className="mt-1 text-sm font-bold">Registration: KHI-624-ZNG</p>
              <p className="mt-4 text-xs font-bold text-ink/70">Demo vehicle and verification information only.</p>
            </div>
            <Link href="/my-rides" className="inline-flex min-h-12 items-center justify-center border-[3px] border-ink bg-taxi-yellow px-5 font-black shadow-[5px_5px_0_#171717] active:translate-y-1 active:shadow-none">
              ← Back to My Rides
            </Link>
          </aside>
        </div>
      </Container>
    </main>
  );
}
