# Elite Gate — app (Expo + Supabase)

Event-ticketing app built from the Elite Gate Figma design. One codebase for iPhone, Android and web.

## What's real vs. simulated
| Real (database + server rules) | Simulated (until contracts are signed) |
|---|---|
| Email sign-in with a 6-digit code | Card / Apple Pay / tabby / tamara charges |
| Events, ticket types, stock, 4-per-person limit | Wallet top-up money |
| Live QR signed by the server, refreshes every 15 s | Nafath ID verification |
| Official resale with price cap, new QR on every resale | |
| Seller paid only after the buyer is scanned | |
| Free transfer to a friend (once per ticket) | |
| Gate scanner: valid / used / screenshot / wrong gate | |
| Group chats in real time | |
| Reviews only from attendees | |
| Arabic (RTL) / English, light / dark | |
| Delete account (App Store requirement) | |

## 1. Set up the database (5 minutes)
1. Create a project at https://supabase.com (free plan is fine for testing).
2. **SQL Editor → New query →** paste all of `supabase/schema.sql` → **Run**.
3. **Authentication → Emails → Magic Link** template: replace the body with
   ```html
   <h2>Your Elite Gate code</h2><p>Enter this code in the app:</p><h1>{{ .Token }}</h1>
   ```
   (Without this, Supabase emails a link instead of a code.)
4. **Project Settings → API**: copy the *Project URL* and the *anon public* key.
   Never put the `service_role` key in the app.

## 2. Run the app
```bash
cp .env.example .env      # paste the URL and anon key
npm install
npx expo start            # scan the QR with the Expo Go app (iPhone/Android)
npx expo start --web      # or open in the browser
```

## 3. Try the full flow (needs 2–3 accounts)
1. Sign in → Profile → Wallet → *Add 100 SAR (demo)*.
2. Buy tickets for an event → open the ticket: the QR changes every 15 s.
3. Resell it (price capped at +10%) → sign in with a 2nd account → Resale market → Buy.
4. 3rd account → Settings → *Gate staff mode (demo)* → Profile → Gate scanner → scan the buyer's QR.
   Scan again → "Don't let in". The seller's wallet is paid after the first scan.
5. Chats → New group → add the other account's username → chat live.

## Before launch
- Remove `demo_toggle_staff` and `top_up` from the database; give staff roles from an admin tool.
- Connect a payment gateway + tabby/tamara merchant accounts; replace the simulated methods in `purchase_tickets` / `buy_listing`.
- Custom SMTP for emails (Supabase's built-in email has low sending limits).
- Apple / Google sign-in, an Apple Developer account, and store listings.
- Google Maps API key for Android (iOS uses Apple Maps with no key).

## Project structure
- `app/` — screens (expo-router): tabs (home, map, tickets, chats, profile), event, checkout, ticket, resell, send, market, wallet, chat, settings, delete-account, reviews, scanner
- `src/lib/` — Supabase client, session, theme (Figma tokens, light/dark), i18n (EN/AR)
- `src/components/` — UI kit, icons, logo, map (Apple/Google on phones, OpenStreetMap on web)
- `supabase/schema.sql` — tables, row-level security and all business rules
