import type { SupabaseClient } from "@supabase/supabase-js";

export type MembershipStatus = "ACTIVE";

export type MembershipLookup =
  | { kind: "loaded"; application: { status: MembershipStatus; institution: string | null } | null }
  | { kind: "unavailable" };

function isMembershipStatus(value: unknown): value is MembershipStatus {
  return value === "ACTIVE";
}

export async function getMembershipApplication(
  supabase: SupabaseClient,
  userId: string,
): Promise<MembershipLookup> {
  let result;
  try {
    result = await supabase
      .from("membership_applications")
      .select("status, institution")
      .eq("user_id", userId)
      .maybeSingle();
  } catch (error) {
    console.error("Unable to load membership application status:", error);
    return { kind: "unavailable" };
  }

  if (result.error) {
    console.error("Unable to load membership application status:", result.error.message);
    return { kind: "unavailable" };
  }

  if (!result.data) return { kind: "loaded", application: null };
  if (!isMembershipStatus(result.data.status)) {
    console.error("Membership application has an unrecognized status.");
    return { kind: "unavailable" };
  }

  return {
    kind: "loaded",
    application: { status: result.data.status, institution: result.data.institution },
  };
}
