import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../lib/db";
import { requireAuth, isCompanyAdmin } from "../../../lib/auth";
import { locations } from "../../../db/schema";
import { z } from "zod";

const createLocationSchema = z.object({
  name: z.string().min(1),
  address: z.string().optional(),
  city: z.string().optional(),
});

// GET /api/locations — list all active locations (for the location switcher)
export async function GET() {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;

  const all = await db.query.locations.findMany({
    where: (l, { eq }) => eq(l.isActive, true),
    orderBy: (l, { asc }) => asc(l.name),
  });

  return NextResponse.json(all);
}

// POST /api/locations — only company admins can open a new location.
// This is the "opening more locations" growth path: no schema change
// needed, just a new row + a new Clerk Organization to match it.
export async function POST(req: NextRequest) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const { orgRole } = authResult;

  if (!isCompanyAdmin(orgRole)) {
    return NextResponse.json({ error: "Only admins can add locations" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createLocationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const [created] = await db.insert(locations).values(parsed.data).returning();
  return NextResponse.json(created, { status: 201 });
}
