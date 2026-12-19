"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { getMembershipApplication } from "@/lib/supabase/membership";

export function MembershipPassportStatus() {
  const [status, setStatus] = useState("Loading membership status");
  const [institution, setInstitution] = useState("");

  useEffect(() => {
    let active = true;
    async function loadMembership() {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        setStatus("Membership unavailable");
        return;
      }

      const { data, error } = await supabase.auth.getUser();
      if (error) {
        console.error("Unable to load account for Trust Passport membership:", error.message);
        if (active) setStatus("Membership unavailable");
        return;
      }
      if (!data.user) {
        if (active) setStatus("Not applied");
        return;
      }

      const result = await getMembershipApplication(supabase, data.user.id);
      if (!active) return;
      if (result.kind === "unavailable") {
        setStatus("Membership unavailable");
        return;
      }

      setStatus(result.application?.status ?? "Not applied");
      setInstitution(result.application?.institution ?? "");
    }

    void loadMembership();
    return () => {
      active = false;
    };
  }, []);

  const style = status === "ACTIVE" ? "bg-taxi-yellow" : "bg-cream";

  return (
    <div className={`mt-5 border-2 border-ink p-4 ${style}`}>
      <p className="text-xs font-black uppercase tracking-[0.14em]">Zango membership</p>
      <p className="mt-2 text-xl font-black uppercase">
        {status === "ACTIVE" ? "STATUS: ACTIVE MEMBER" : status}
      </p>
      {institution && <p className="mt-2 text-xs font-black uppercase">Community · {institution}</p>}
      <p className="mt-2 text-xs font-bold leading-5">
        Membership activation does not imply identity, student, or workplace verification.
      </p>
      <Link href="/membership" className="mt-3 inline-flex min-h-10 items-center border-2 border-ink bg-white px-3 text-xs font-black text-ink">
        View Membership
      </Link>
    </div>
  );
}
