import Link from "next/link";

export function AccountNavigation() {
  return (
    <nav className="flex flex-wrap items-center gap-2" aria-label="Account navigation">
      <Link href="/dashboard" className="border-2 border-ink bg-white px-3 py-2 text-xs font-black shadow-[3px_3px_0_#171717] hover:bg-taxi-yellow">
        Dashboard
      </Link>
      <Link href="/my-rides" className="border-2 border-ink bg-white px-3 py-2 text-xs font-black shadow-[3px_3px_0_#171717] hover:bg-taxi-yellow">
        My Rides
      </Link>
      <Link href="/trust-passport" className="border-2 border-ink bg-white px-3 py-2 text-xs font-black shadow-[3px_3px_0_#171717] hover:bg-taxi-yellow">
        Trust Passport
      </Link>
      <Link href="/profile" className="border-2 border-ink bg-white px-3 py-2 text-xs font-black shadow-[3px_3px_0_#171717] hover:bg-taxi-yellow">
        Profile
      </Link>
      <Link href="/membership" className="border-2 border-ink bg-taxi-yellow px-3 py-2 text-xs font-black shadow-[3px_3px_0_#171717] hover:bg-orange hover:text-white">
        Membership
      </Link>
    </nav>
  );
}
