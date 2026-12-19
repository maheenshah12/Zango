"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function getAvatarLabel(user: { user_metadata: Record<string, unknown>; email?: string } | null) {
  const metadataName = user?.user_metadata.full_name;
  const name = typeof metadataName === "string" && metadataName.trim()
    ? metadataName.trim()
    : user?.email ?? "";

  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

export function HeaderAccountMenu() {
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);
  const [avatarLabel, setAvatarLabel] = useState("?");
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();

    const sync = async () => {
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        setSignedIn(Boolean(data.session));
        setAvatarLabel(getAvatarLabel(data.session?.user ?? null));
      } else {
        setSignedIn(false);
        setAvatarLabel("?");
      }
    };

    sync();
    window.addEventListener("storage", sync);

    const subscription = supabase?.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
      setAvatarLabel(getAvatarLabel(session?.user ?? null));
    }).data.subscription;

    return () => {
      window.removeEventListener("storage", sync);
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    function closeMenu(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", closeMenu);
    return () => document.removeEventListener("mousedown", closeMenu);
  }, []);

  async function signOut() {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    setSignedIn(false);
    setAvatarLabel("?");
    setOpen(false);
    router.push("/");
  }

  if (!signedIn) {
    return (
      <Link
        href="/sign-in"
        aria-label="Sign in or sign up"
        className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-white text-lg font-black shadow-[3px_3px_0_#171717] transition-transform hover:-translate-y-0.5"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="12" cy="7.5" r="3.5" />
          <path d="M5 21c.7-4.2 3-6.5 7-6.5s6.3 2.3 7 6.5" />
        </svg>
      </Link>
    );
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open account menu"
        className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-taxi-yellow text-lg font-black shadow-[3px_3px_0_#171717] transition-transform hover:-translate-y-0.5"
      >
        {avatarLabel}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-14 z-50 w-52 border-[3px] border-ink bg-white p-2 shadow-[5px_5px_0_#171717]">
          {[
            ["Dashboard", "/dashboard"],
            ["My Rides", "/my-rides"],
            ["My Profile", "/profile"],
            ["Trust Passport", "/trust-passport"],
            ["Membership", "/membership"],
          ].map(([label, href]) => (
            <Link key={href} role="menuitem" href={href} onClick={() => setOpen(false)} className="block border-b-2 border-ink px-3 py-2.5 text-sm font-black last:border-b-0 hover:bg-taxi-yellow">
              {label}
            </Link>
          ))}
          <button type="button" role="menuitem" onClick={signOut} className="mt-1 min-h-10 w-full border-2 border-ink bg-orange px-3 text-sm font-black text-white">
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
