import {
  pgTable,
  text,
  integer,
  timestamp,
  uuid,
  pgEnum,
  numeric,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// A location is a physical store (e.g. "Luggage Depot - Chinook",
// "Suitcase Hub - Sunridge" — same company, different storefront name).
export const locations = pgTable("locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(), // storefront display name, may differ per location
  address: text("address"),
  city: text("city"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Shared catalog: every location sells from the same product list.
// Stock levels are tracked separately, per location, in `stock`.
export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  brand: text("brand"),
  category: text("category"), // e.g. "Hardside Luggage", "Backpack", "Accessory"
  costPrice: numeric("cost_price", { precision: 10, scale: 2 }),
  retailPrice: numeric("retail_price", { precision: 10, scale: 2 }).notNull(),
  barcode: text("barcode"), // scanned value, may differ from SKU
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Current stock count for a product AT a specific location.
// This is the number the "how many pieces are left" question hits.
export const stock = pgTable("stock", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  locationId: uuid("location_id")
    .notNull()
    .references(() => locations.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(0),
  lowStockThreshold: integer("low_stock_threshold").notNull().default(3),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const movementTypeEnum = pgEnum("movement_type", [
  "received", // new shipment came in
  "sold", // sold to a customer
  "transfer_out", // moved to another location
  "transfer_in", // received from another location
  "adjustment", // manual correction (damaged, lost, recount)
]);

// Every single stock change is logged here. Without this table, counts
// drift from reality within days and staff stop trusting the numbers.
export const stockMovements = pgTable("stock_movements", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id")
    .notNull()
    .references(() => products.id),
  locationId: uuid("location_id")
    .notNull()
    .references(() => locations.id),
  type: movementTypeEnum("type").notNull(),
  quantityChange: integer("quantity_change").notNull(), // positive or negative
  relatedLocationId: uuid("related_location_id").references(() => locations.id), // for transfers
  performedByClerkUserId: text("performed_by_clerk_user_id").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Extra profile info for staff beyond what Clerk stores natively.
// This is the "Employee Information Form" from the assignment rubric,
// now serving a real purpose: assigning staff to a location + role.
export const roleEnum = pgEnum("role", ["admin", "manager", "staff"]);

export const employeeProfiles = pgTable("employee_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  clerkUserId: text("clerk_user_id").notNull().unique(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  postalCode: text("postal_code").notNull(),
  employeeId: text("employee_id").notNull().unique(),
  locationId: uuid("location_id")
    .notNull()
    .references(() => locations.id),
  role: roleEnum("role").notNull().default("staff"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// --- Relations (for Drizzle's relational query API) ---
export const locationsRelations = relations(locations, ({ many }) => ({
  stock: many(stock),
  employees: many(employeeProfiles),
}));

export const productsRelations = relations(products, ({ many }) => ({
  stock: many(stock),
  movements: many(stockMovements),
}));

export const stockRelations = relations(stock, ({ one }) => ({
  product: one(products, { fields: [stock.productId], references: [products.id] }),
  location: one(locations, { fields: [stock.locationId], references: [locations.id] }),
}));
