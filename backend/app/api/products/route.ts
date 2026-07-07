import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../lib/db";
import { requireAuth, canDeleteOrManageCatalog } from "../../../lib/auth";
import { products, stock, locations } from "../../../db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const createProductSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  brand: z.string().optional(),
  category: z.string().optional(),
  costPrice: z.string().optional(),
  retailPrice: z.string().min(1),
  barcode: z.string().optional(),
  // Optional: seed initial stock at one or more locations on creation
  initialStock: z.array(z.object({ locationId: z.string(), quantity: z.number() })).optional(),
});

// GET /api/products?locationId=xxx
// Returns the shared catalog joined with stock at the given location
// (or all locations, if none specified — used by admin dashboard).
export async function GET(req: NextRequest) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;

  const locationId = req.nextUrl.searchParams.get("locationId");

  const allProducts = await db.query.products.findMany({
    where: eq(products.isActive, true),
    with: {
      stock: locationId
        ? { where: (s, { eq }) => eq(s.locationId, locationId) }
        : true,
    },
  });

  return NextResponse.json(allProducts);
}

// POST /api/products
// Only managers/admins can add new products to the shared catalog.
export async function POST(req: NextRequest) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const { orgRole } = authResult;

  if (!canDeleteOrManageCatalog(orgRole)) {
    return NextResponse.json({ error: "Not authorized to add products" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const [created] = await db.insert(products).values(parsed.data).returning();

  // Seed stock rows so every location has an explicit (even if zero) count
  const allLocations = parsed.data.initialStock
    ? parsed.data.initialStock
    : (await db.select({ id: locations.id }).from(locations)).map((l) => ({
        locationId: l.id,
        quantity: 0,
      }));

  if (allLocations.length > 0) {
    await db.insert(stock).values(
      allLocations.map((l) => ({
        productId: created.id,
        locationId: l.locationId,
        quantity: l.quantity,
      }))
    );
  }

  return NextResponse.json(created, { status: 201 });
}
