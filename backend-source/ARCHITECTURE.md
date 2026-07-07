# Luggage Depot Inventory Portal — Architecture Plan

## Stack decision
- **Backend:** Next.js (App Router) API routes, deployed on Vercel
- **Database:** Neon Postgres + Drizzle ORM
- **Auth & roles:** Clerk, using **Organizations** as the location model
- **Mobile app:** Expo (React Native) — this is the assignment deliverable
- **Barcode scanning:** expo-camera (built-in barcode scanning support)

## Why Clerk Organizations = Locations
Instead of hand-building invite flows and permission checks, each store
location becomes a Clerk Organization:
- Adding a new location later = creating a new Clerk Organization. Zero new
  auth code needed when they open store #4.
- Clerk's built-in roles (`admin`, `manager`, `member` — we relabel as
  `admin`/`manager`/`staff`) gate who can delete vs. just adjust stock.
- Staff can belong to one location; an owner/admin can belong to all of
  them and switch between locations in the app.

## Data model (see db/schema.ts)
- `locations` — one row per storefront (different display names allowed)
- `products` — the shared catalog, one row per SKU across the whole company
- `stock` — quantity of a product AT a specific location (this is the
  number that answers "how many are left")
- `stock_movements` — audit trail of every change (received, sold,
  transferred, adjusted) — without this, counts silently drift and staff
  stop trusting the app within a couple weeks
- `employee_profiles` — extends Clerk's user with the fields Clerk doesn't
  store (phone, postal code, employee ID, assigned location, role)

## How this maps to the assignment rubric
| Assignment requirement | Real implementation |
|---|---|
| Employee Info Form, 5+ fields, validation | `employee_profiles` creation form — same Zod rules as before, now actually assigns a real staff member to a real location |
| Sign-In form | Clerk sign-in, wrapped in the same styled `FormField` components |
| Sign-Up form | Clerk sign-up → triggers employee profile creation |
| Navigation | Location switcher (for admins) + tab navigation: Dashboard / Products / Scan / Team |
| Styling & UX | Same design system as before, extended with a fresh Luggage Depot brand look |

## Build phases
1. ✅ Data model (done — `db/schema.ts`)
2. Backend API routes: products CRUD, stock adjust/transfer, locations CRUD, low-stock query
3. Clerk Organizations setup + webhook to sync into `employee_profiles`
4. Mobile app: auth screens (Sign-In/Sign-Up via Clerk), Employee onboarding form
5. Mobile app: Dashboard, Product list + stock counts per location, Add/Adjust stock (with barcode scan), Location switcher for admins

## Branding direction (fresh, since no existing brand assets)
Deep navy + warm gold accent — signals "established, trustworthy retailer"
rather than a generic startup-blue app. Logo mark: a simple suitcase/tag
silhouette. This differentiates visually from Canada Luggage Depot's
red/white branding and TUMI's minimalist black, so it doesn't look like a
copy of either competitor.
