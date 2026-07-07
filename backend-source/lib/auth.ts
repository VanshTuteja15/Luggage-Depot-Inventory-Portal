import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/**
 * Every location = a Clerk Organization. orgId on the session tells us
 * which location the signed-in user is acting as; orgRole tells us
 * admin / manager / staff (mapped from Clerk's org roles).
 */
export async function requireAuth() {
  const { userId, orgId, orgRole } = await auth();

  if (!userId) {
    return { error: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  }

  return { userId, orgId: orgId ?? null, orgRole: orgRole ?? null };
}

/**
 * Admins can act across all locations (no orgId scoping needed on their
 * requests). Managers and staff are restricted to their current org
 * (location). Use this to decide whether to filter queries by locationId.
 */
export function isCompanyAdmin(orgRole: string | null) {
  return orgRole === "org:admin";
}

export function canDeleteOrManageCatalog(orgRole: string | null) {
  return orgRole === "org:admin" || orgRole === "org:manager";
}
