<div align="center">

<img src="./public/icons/icon-512.png" alt="techassure" width="110" height="110" />

<br />

<img src="./public/images/logo-wordmark.png" alt="techassure wordmark" width="260" />

**Phones · Laptops · Accessories — Swap, Buy & Sell**

📍 Sel Filling Station, UPSA · Accra, Ghana &nbsp;|&nbsp; 📞 [057 227 3425](tel:+233572273425)

</div>

---

## What this is

A full-stack commerce platform for **techassure**: customer storefront, order and trade-in backend, and a staff admin portal, built on **Next.js 16 (App Router) + React 19 + TypeScript**.

Persistence, payments and messaging are currently **mocks behind clean seams**, so the whole system runs end to end on a laptop and each mock can be swapped for a real service without touching the UI.

| Area | What works today |
| :--- | :--- |
| **Storefront** | Catalogue from the database, URL-driven filters (category, brand, condition, price, sort, search), product pages with storage variants and colours, quick view, cart, wishlist and compare (saved in the browser), coupons, checkout (pickup or delivery anywhere in Ghana), order confirmation, order tracking, customer reviews (moderated, with verified-purchase badges). |
| **Account** | Register and sign in; forgot and reset password (single-use link that expires after 30 minutes); profile; password change; order history; swap requests. |
| **Content** | About, FAQ (with FAQ structured data), contact form, and policy pages: warranty and returns, delivery, privacy, terms. |
| **Swap / sell** | Instant trade-in estimate by model, storage, condition, battery and faults. The request goes to staff, and can be linked to the device the customer wants. |
| **Backend** | Versioned REST API (`/api/v1`). All input validated with zod. Server-side pricing; the client's prices are never trusted. Stock is reserved and released atomically. Order lifecycle state machine. Signed httpOnly sessions. Rate limiting. Audit log. |
| **Admin portal** | Dashboard (revenue, orders, average order value, pipeline, top products, low stock), orders (status workflow, payments, printable invoice), **in-store sales**, product editor (variants, specs, gallery), inventory, swaps (inspect and quote), customers (with a full history page for each), review moderation, messages inbox and notification log, coupons and newsletter, team and user management, settings (delivery fees, home page promo card), activity log, CSV exports. Two roles: admin and staff. |
| **Notifications** | SMS and email for order placed, order status changes, swap received, swap offer and password reset. They are written to an outbox (Admin → Messages) and the server log until a provider is connected. |
| **Quality** | Typecheck, ESLint and Vitest (29 tests covering pricing, coupons, stock, order lifecycle, in-store sales, reviews, settings, password reset, disabled accounts, migrations and safety across workers) are all clean. Security headers. SEO: metadata, Product JSON-LD, sitemap, robots. Installable as an app (PWA). |

## Quick start

```bash
npm install
cp .env.example .env.local   # then set SESSION_SECRET (command is in the file)
npm run dev                  # http://localhost:3000
```

On first request the mock database is seeded into `.data/db.json`: 38 products, about 46 demo orders, swap requests and coupons. Run `npm run db:reset` to wipe it and reseed.

**Demo accounts** (local only; the passwords are in `.env.example`):

| Email | Role | Can do |
| :--- | :--- | :--- |
| `admin@techassure.local` | admin | Everything, including product and pricing edits, coupons and the activity log |
| `staff@techassure.local` | staff | Orders, swaps and stock adjustments |
| `ama@example.com` | customer | Storefront account with order history |

The admin portal is at **`/admin`**. Demo coupons: `UPSA10` (10% off orders over GH₵500), `WELCOME100`, and `WORKERSDAY30` (expired, to show the rejection path).

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` / `build` / `start` | Next.js dev, production build and serve |
| `npm run check` | Typecheck, then lint, then tests (run before pushing) |
| `npm test` / `npm run test:watch` | Vitest |
| `npm run db:reset` | Delete the mock database; it reseeds on the next request |

## Architecture

```text
src/
├── app/
│   ├── (store)/            # Customer storefront (shared header/footer layout)
│   │   ├── page.tsx        #   home — merchandised from live inventory
│   │   ├── shop/ product/[slug]/ cart/ checkout/ checkout/success/
│   │   ├── swap/ track-order/ wishlist/ compare/
│   │   ├── login/ register/ account/ forgot-password/ reset-password/
│   │   └── about/ faq/ contact/ policies/[slug]/
│   ├── admin/
│   │   ├── login/          # Staff sign-in
│   │   ├── (portal)/       # Auth-guarded portal: dashboard, orders (+ in-store sale),
│   │   │                   #   products, inventory, swaps, customers/[key], reviews,
│   │   │                   #   messages, marketing, users, settings, activity
│   │   └── actions.ts      # Server Actions (each re-checks role + validates)
│   ├── api/v1/             # REST route handlers (thin: parse → service → JSON)
│   ├── sitemap.ts robots.ts manifest.ts layout.tsx
├── server/                 # Server-only. Never imported by client code.
│   ├── db/                 #   store.ts (mock JSON DB, file lock, change detection),
│   │                       #   migrations.ts, seed/
│   ├── services/           #   catalog, orders, payments, swaps, users, reviews,
│   │                       #   messages, notify, settings, marketing, analytics,
│   │                       #   navigation, merchandising, media
│   ├── auth/               #   password (scrypt), token (HMAC), session
│   ├── http.ts errors.ts   #   API envelope, error mapping, rate limiting
├── lib/                    # Isomorphic domain code shared by server + client:
│                           #   types, schemas (zod), pricing, money, trade-in, format
├── features/               # Client state: cart, wishlist, compare, auth, toasts
├── components/             # UI by feature: home, product, shop, cart, checkout,
│                           #   track, swap, account, layout, admin, ui
└── proxy.ts                # Optimistic route guard for /admin and /account
tests/                      # Vitest suites
```

**Layering rules**
- `app/` stays thin. Pages and route handlers call `server/services`, and services own the business rules.
- `lib/` holds pure functions used by both sides. For example, `quote()` prices the cart preview in the browser and the real order on the server.
- `server/db/store.ts` is the only persistence seam. Every write takes a lock that works across processes, re-reads the latest file, runs the mutation on a copy, and commits only if it succeeds. Every read reloads if another Next.js worker has changed the file. Schema changes go through `migrations.ts`, which never deletes data.

**Key behaviours**
- **Prices and stock are authoritative on the server.** Checkout sends only product and variant IDs and quantities. The server re-prices every line, checks stock, applies the coupon and reserves units, all in one transaction. Cancelling an order releases the stock.
- **Order states:** `pending → confirmed → processing → ready | out_for_delivery → delivered`. An order can be cancelled from any open state. Invalid moves are rejected.
- **Auth:** scrypt password hashes and HMAC-signed httpOnly cookies. `proxy.ts` does a fast cookie check; the admin layout and every Server Action check again against the database. Login takes the same time whether or not the account exists, so it can't be used to discover accounts.
- **Tracking** needs both the order number and the phone number used at checkout, so order numbers can't be guessed to look up other people's orders.
- **Password reset** links expire after 30 minutes and work only once. Tokens are stored hashed, the response is the same whether or not the email exists, and reset links are hidden from staff in the notification log.
- **Forms** all fall back to POST, so passwords never end up in a URL even if JavaScript hasn't loaded. API responses are `no-store`.
- **Caching:** storefront pages are static or prerendered. Admin changes and new orders trigger `revalidatePath`, so shoppers see new prices and stock immediately.

## REST API (`/api/v1`)

Every response uses the envelope `{ data }` on success or `{ error: { code, message, details } }` on failure.

| Method | Path | Notes |
| :--- | :--- | :--- |
| GET | `/products` | `q, category, brand, condition, min, max, sort, page, pageSize` |
| GET | `/products/{slug}` | Full product with variants and specs |
| POST | `/orders` | Checkout. Rate limited. Returns the order number |
| POST | `/orders/track` | `{ number, phone }` |
| POST | `/swaps` | Trade-in or sell request |
| POST | `/coupons/validate` | `{ code, subtotal }` |
| POST | `/newsletter` | `{ email }` |
| GET / POST | `/products/{slug}/reviews` | Approved reviews (public); submitting one requires sign-in and goes to moderation |
| POST | `/contact` | Contact form, delivered to the admin inbox |
| POST | `/auth/login` · `/auth/register` · `/auth/logout` | Sets or clears the session cookie |
| POST | `/auth/forgot` · `/auth/reset` | Password reset (gives no hint whether an account exists) |
| GET | `/auth/me` · `/account/orders` · `/account/swaps` | Current user, their orders and swap requests |
| PATCH / POST | `/account/profile` · `/account/password` | Self-service profile and password change |
| GET | `/admin/export/{orders\|customers\|subscribers}` | CSV export, staff only. Protected against spreadsheet formula injection |
| GET | `/health` | Liveness check |

## Catalogue data and images

- **Prices:** iPhone 17 Pro Max (GH₵24,500 / 26,500), iPad 11th gen (GH₵5,700 / 7,900) and iPad 10th gen (GH₵4,900 / 6,500) come from techassure's own flyers. **Every other price is a market estimate** based on iStoreGH and Jiji listings from late 2026. Confirm them in **Admin → Products** before launch.
- **Ratings** start at zero. Nothing is fabricated; they are calculated only from approved customer reviews.
- **Policies** (warranty lengths, the 7-day return window, privacy, terms) in `src/components/content/policies.ts` are sensible defaults. The owner should review them before launch.
- **Images** in `public/images/products/` are official manufacturer product renders from the Apple, Samsung and Dell image CDNs. Using manufacturer imagery for products you resell is common practice, but confirm each brand's terms, or replace them with your own photos, before going live. Brand logos, flyers and app icons are techassure's own assets.

## Roadmap: integrations (next phase)

| Mock today | Swap in | Where |
| :--- | :--- | :--- |
| JSON file DB (`.data/db.json`) | Postgres (for example Neon or Supabase) with Drizzle or Prisma | `src/server/db/` |
| Instant "paid" charge | Paystack or Hubtel (MoMo and card), plus webhooks | `src/server/services/payments.ts` |
| Outbox only (logged) | SMS (Hubtel or Arkesel), WhatsApp and email (Resend) | `deliver()` in `src/server/services/notify.ts` |
| Image library from `/public` | Object storage (S3, R2 or Cloudinary) with uploads in the product editor | `server/services/media.ts`, `ProductForm` |
| In-process rate limiter | Redis or Upstash | `src/server/http.ts` |
| — | Analytics, error tracking (Sentry) | — |

## Deploy

Any Node host works. Set `SESSION_SECRET` (at least 32 characters), `NEXT_PUBLIC_SITE_URL` and the `SEED_*` variables. The mock store falls back to memory on read-only filesystems, so **connect a real database before production use.**
