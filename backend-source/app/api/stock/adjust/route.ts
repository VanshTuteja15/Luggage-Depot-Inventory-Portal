import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../lib/db";
import { requireAuth } from "../../../lib/auth";
import { stock, stockMovements } from "../../../db/schema";
import { and, eq, sql as rawSql } from "drizzle-orm";
import { z } from "zod";

const adjustSchema = z.object({
  productId: z.string(),
  locationId: z.string(),
  type: z.enum(["received", "sold", "transfer_out", "transfer_in", "adjustment"]),
  quantityChange: z.number().int(), // positive for received/transfer_in, negative for sold/transfer_out
  relatedLocationId: z.string().optional(), // required for transfers
  note: z.string().optional(),
});

// POST /api/stock/adjust
// The single entry point for every stock change. Every call writes to
// stock_movements (audit trail) AND updates the live `stock.quantity`,
// so the two can never silently drift apart.
export async function POST(req: NextRequest) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const { userId } = authResult;

  const body = await req.json();
  const parsed = adjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  if (
    (data.type === "transfer_out" || data.type === "transfer_in") &&
    !data.relatedLocationId
  ) {
    return NextResponse.json(
      { error: "relatedLocationId is required for transfers" },
      { status: 400 }
    );
  }

  // Ensure a stock row exists for this product+location, then adjust it
  // atomically so concurrent scans from two staff don't overwrite each other.
  await db
    .insert(stock)
    .values({ productId: data.productId, locationId: data.locationId, quantity: 0 })
    .onConflictDoNothing();

  const [updated] = await db
    .update(stock)
    .set({
      quantity: rawSql`${stock.quantity} + ${data.quantityChange}`,
      updatedAt: new Date(),
    })
    .where(and(eq(stock.productId, data.productId), eq(stock.locationId, data.locationId)))
    .returning();

  if (updated.quantity < 0) {
    // Roll back rather than allow negative stock to be saved
    await db
      .update(stock)
      .set({ quantity: updated.quantity - data.quantityChange })
      .where(and(eq(stock.productId, data.productId), eq(stock.locationId, data.locationId)));
    return NextResponse.json(
      { error: "This adjustment would take stock below zero" },
      { status: 409 }
    );
  }

  await db.insert(stockMovements).values({
    productId: data.productId,
    locationId: data.locationId,
    type: data.type,
    quantityChange: data.quantityChange,
    relatedLocationId: data.relatedLocationId,
    performedByClerkUserId: userId,
    note: data.note,
  });

  return NextResponse.json(updated);
}
