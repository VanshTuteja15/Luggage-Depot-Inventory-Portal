# Luggage Depot Inventory Portal

Two projects that work together:
- **luggage-depot-backend/** — Next.js API + Neon Postgres + Drizzle + Clerk
- **LuggageDepotApp/** — the Expo mobile app (your assignment deliverable)

## 1. Backend setup

```bash
npx create-next-app@latest luggage-depot-api --typescript --app
cd luggage-depot-api
npm install drizzle-orm @neondatabase/serverless zod @clerk/nextjs
npm install -D drizzle-kit
```

Copy in: `db/schema.ts`, `lib/db.ts`, `lib/auth.ts`, and everything under `app/api/`.

Create `.env.local`:
```
DATABASE_URL=your_neon_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

Push the schema and deploy:
```bash
npx drizzle-kit push
vercel deploy
```

In the **Clerk Dashboard**: enable Organizations, and create one
Organization per store location (this is what lets an owner switch
between "Luggage Depot - Chinook" and "Suitcase Hub - Sunridge" without
any extra code when they open location #4, #5...).

## 2. Mobile app setup

```bash
npx create-expo-app@latest LuggageDepotApp --template
cd LuggageDepotApp
npx expo install @clerk/clerk-expo expo-secure-store expo-camera
npx expo install react-hook-form zod @hookform/resolvers
npx expo install @react-navigation/native @react-navigation/native-stack
npx expo install react-native-screens react-native-safe-area-context
npx expo install @expo/vector-icons expo-status-bar
```

Copy in everything under `src/` and the root `App.tsx`.

Create `.env`:
```
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
EXPO_PUBLIC_API_URL=https://your-deployed-backend.vercel.app
```

Run it:
```bash
npx expo start
```

## What to demo for the assignment AND the pitch

1. **Sign up** a new staff account → assign them to a location + role via
   the Employee form (this is the assignment's required form trio, now
   doing real work)
2. **Dashboard** — total pieces in stock, low-stock alert count, location
   switcher (if signed in as an admin across multiple locations)
3. **Scan & Adjust** — point the camera at any barcode, tap Received or
   Sold, watch the count change. This is the "wow" moment in a live demo —
   nobody expects a school project to have working barcode scanning.
4. **Product List** — per-location stock counts, low-stock items visually
   flagged

## Honest gaps to be upfront about before pitching

- The barcode → product lookup is simplified for the demo (see the note
  in `ScanScreen.tsx`) — a real deployment needs a `/api/products/lookup?barcode=`
  endpoint and a "register this barcode" flow for new products.
- No image upload for products yet.
- No reporting/export screen yet (sales trends, CSV export) — a natural
  "phase 2" to mention if they ask what's next.

Being upfront about what's a working v1 vs. what's roadmap is more
convincing than pretending it's finished — a real business owner will
respect that more than a sales pitch.
