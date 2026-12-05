<div align="center">

<img src="./public/icons/icon-512.png" alt="techassure" width="104" height="104" />

<br />

<img src="./public/images/logo-wordmark-light.png" alt="techassure" width="260" />

**LIFE AHEAD, GET ASSURED!!**

Phones · Laptops · Accessories — we swap, buy &amp; sell

Accra: opposite Sel Filling Station (UPSA, Madina) &nbsp;·&nbsp; Kumasi: Ayeduase Gate (KNUST)
<br />
Call / WhatsApp **057 227 3425** &nbsp;·&nbsp; Techassureltd@gmail.com &nbsp;·&nbsp; [@techassureltd](https://www.instagram.com/techassureltd/)

</div>

---

## Contents

1. [What this is](#what-this-is)
2. [Quick start](#quick-start)
3. [Demo accounts and data](#demo-accounts-and-data)
4. [Scripts](#scripts)
5. [Configuration](#configuration)
6. [Feature tour](#feature-tour)
7. [Design system](#design-system)
8. [Home page and header](#home-page-and-header)
9. [Architecture](#architecture)
10. [Data model and migrations](#data-model-and-migrations)
11. [Business rules](#business-rules)
12. [Security](#security)
13. [REST API](#rest-api)
14. [Admin portal](#admin-portal)
15. [Catalogue, prices and images](#catalogue-prices-and-images)
16. [Design explorations](#design-explorations)
17. [Testing and quality](#testing-and-quality)
18. [Troubleshooting](#troubleshooting)
19. [Deployment](#deployment)
20. [Roadmap: real integrations](#roadmap-real-integrations)
21. [Before going live: checklist](#before-going-live-checklist)

---

## What this is

A complete commerce platform for **techassure (Techassure Limited)**, a phone, laptop and accessories retailer with branches at UPSA in Accra and KNUST in Kumasi. It has three parts that share one codebase:

| Part | Who it's for | Where |
| :--- | :--- | :--- |
| **Storefront** | Customers shopping on phone or desktop | `/`, `/shop`, `/product/…`, `/cart`, `/checkout`, `/swap`, `/account`, … |
| **Backend** | The storefront, the admin portal and future mobile apps | `/api/v1/*` and server-only services in `src/server/` |
| **Admin portal** | Shop owner (admin) and shop staff | `/admin` |

**Built with:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, CSS Modules, zod 4, zustand 5, lucide icons, Vitest.

**Mocks for now.** The database, payments and SMS/email are mocks behind clean seams. The whole system runs end to end on a laptop with no accounts or keys, and each mock can be replaced by a real service without touching the UI (see [Roadmap](#roadmap-real-integrations)).

> **Important:** this project pins **Next.js 16**, which changed several APIs (for example `middleware.ts` is now `proxy.ts`, and `params`/`searchParams`/`cookies()` are async). Read the guides in `node_modules/next/dist/docs/` before changing framework-level code. `AGENTS.md` says the same for AI assistants.

---

## Quick start

Requirements: **Node.js 20+** and npm.

```bash
npm install
cp .env.example .env.local
```

Generate a session secret and paste it into `SESSION_SECRET` in `.env.local`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Then run the dev server:

```bash
npm run dev
```

Open http://localhost:3000 for the shop and http://localhost:3000/admin for the portal.

For a production-like run (faster, and what the screenshots in this repo were taken from):

```bash
npm run build
```

```bash
npm run start
```

On the first request the mock database is created and seeded in `.data/db.json`. Nothing else is needed.

---

## Demo accounts and data

Seeded automatically. Passwords come from `SEED_*` in your env file (see `.env.example`); they are for local development only.

| Email | Role | Can do |
| :--- | :--- | :--- |
| `admin@techassure.local` | admin | Everything: products and prices, coupons, settings, users, activity log |
| `staff@techassure.local` | staff | Orders, in-store sales, swaps, stock adjustments, messages |
| `ama@example.com` | customer | Storefront account with order and swap history |

**Seed data:** 53 active products (plus 3 archived models kept for order history), about 46 demo orders across MoMo, card, cash and bank, 5 swap requests, and 3 coupons:

| Code | Rule |
| :--- | :--- |
| `UPSA10` | 10% off orders over GH₵500 |
| `WELCOME100` | GH₵100 off |
| `WORKERSDAY30` | Expired, to show how rejected codes look |

Reset everything with `npm run db:reset`; the database reseeds on the next request.

---

## Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build (type-checks and prerenders static pages) |
| `npm run start` | Serves the production build on port 3000 |
| `npm run check` | Typecheck, lint and tests in one go. Run before every push |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next.js config) |
| `npm test` / `npm run test:watch` | Vitest, once or in watch mode |
| `npm run db:reset` | Deletes `.data/`; the mock database reseeds on the next request |

---

## Configuration

All settings live in environment variables (`.env.local` locally, the host's settings in production).

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `SESSION_SECRET` | Yes | Signs the session cookie. At least 32 random characters. Changing it signs everyone out |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | Absolute site URL for the sitemap, robots.txt and social previews |
| `SEED_ADMIN_PASSWORD`, `SEED_STAFF_PASSWORD`, `SEED_CUSTOMER_PASSWORD` | For seeding | Passwords for the demo accounts. Don't use `#` (it starts a comment in env files) |
| `DATA_DIR` | No | Where the mock database lives. Default `./.data` |

Business details shown across the site (name, slogan, phone, WhatsApp, branches, hours, socials, map search) live in one file: **`src/lib/store-info.ts`**. Delivery fees and the home page promo card are edited live in **Admin → Settings**.

---

## Feature tour

### Storefront

| Area | What it does |
| :--- | :--- |
| **Home** | Light-blue product slider, trust bar, categories, trending tabs, brands, deals, flyer banners, ideas, Deal of the Day and more (see [Home page and header](#home-page-and-header)) |
| **Shop** `/shop` | Search, category, brand, condition (New / UK used / Open box / Refurbished), **On sale**, price bands, sort, pagination. All filters live in the URL, so any view can be shared or bookmarked |
| **Product** `/product/[slug]` | Gallery, storage/RAM variants with their own price and stock, colours, specs, warranty, reviews with verified-purchase badges, related products, Product JSON-LD for Google |
| **Quick view** | Buy from any product card without leaving the page |
| **Cart, wishlist, compare** | Saved in the browser. Compare up to 4 products side by side |
| **Checkout** | Pickup or delivery anywhere in Ghana (region → city), live delivery fee, coupons, MoMo (MTN, Telecel, AT), card, cash on pickup, bank transfer |
| **Order tracking** `/track-order` | Order number plus the phone used at checkout; shows the status timeline |
| **Swap & sell** `/swap` | Instant trade-in estimate by model, storage, condition, battery health and faults. The request goes to staff and can be linked to the device the customer wants |
| **Account** | Register, sign in, forgot/reset password, profile, password change, order history, swap history |
| **Content** | About, FAQ (with FAQ structured data), contact form (goes to the admin inbox), and policies: warranty and returns, delivery, privacy, terms |
| **Extras** | Installable as an app (PWA), sitemap, robots.txt, metadata on every page |

### Admin portal

Dashboard, orders (with invoices), in-store sales, products, inventory, swaps, customers, reviews, messages, marketing, users, settings and an activity log. See [Admin portal](#admin-portal).

### Notifications

Order placed, order status changes, swap received, swap offer and password reset each create an SMS and/or email. Until a provider is connected they go to an **outbox** you can read in **Admin → Messages** (and the server log).

---

## Design system

The look was chosen with the owner through rounds of live design options (see [Design explorations](#design-explorations)).

**Colours** (from the logo and the shop's Instagram flyers), defined as CSS variables in `src/app/globals.css`:

| Token | Value | Used for |
| :--- | :--- | :--- |
| `--ocean` | `#0e7fc0` | Primary buttons, links, active states |
| `--ocean-2` | `#179dda` | Gradients, highlights |
| `--cyan-hi` | `#07bff5` | Progress lines, small accents |
| `--ocean-tint` | `#e7f5fc` | Soft panels |
| `--night` | `#04192c` | Dark bands |
| `--ink` / `--mute` | `#0d1324` / `#5f6880` | Text |
| `--line` / `--soft` | `#e7eaf1` / `#f2f3f5` | Borders, grey panels |
| `--deal` | `#e5484d` | Discount badges |
| `--plum` / `--indigo` | `#640368` / `#4a2a88` | Exclusive Deals card (from the logo gradient) |
| Flyer sky | `#c6e5f8 → #b4dcf5` | Product-card photo panels, inspired by the price flyers |

**Type:** DM Sans for everything (loaded with `next/font`, self-hosted), Caveat for the few hand-lettered notes.

**Layout:** content width 1280px (`--container`), page padding `--page-pad`. Product cards on the home page use `ProductCard variant="tile"`: sky-blue photo panel, capitalised model name, struck-out old price above a bold price, and a "1 yr warranty" badge, like the shop's flyers.

**Logo files:** `public/images/logo-wordmark-light.png` is the **dark-ink** wordmark for light backgrounds, and `logo-wordmark.png` is the **white** one (the file names are historical).

---

## Home page and header

### Header (`src/components/layout/Header.tsx`)

Three rows, chosen from the [header designs](#design-explorations):

1. **Promo strip** (design 08): "MEGA SALES · Real price drops… · Shop deals ›".
2. **Logo row** (design 09): logo with the slogan **LIFE AHEAD, GET ASSURED!!** underneath, a wide search box, and Track / Account / Cart with small labels. Account and Cart open pop-ups.
3. **Category row** (design 10): iPhone, Samsung, Laptops, iPads, Watches, Audio, Gaming, Accessories, UK used, Swap & Sell, each with an icon. Scrolls sideways on phones.

### Home page (`src/app/(store)/page.tsx`)

Sections, top to bottom:

| # | Section | Component | Data |
| :--- | :--- | :--- | :--- |
| 1 | Hero slider: one product per slide on a podium, discount badge, tab rail, autoplay that pauses on hover/focus and respects reduced motion | `HeroSlider` | `SPOTLIGHT.heroSlides` |
| 2 | Trust bar | `TrustBar` | Free-delivery threshold from Settings |
| 3 | Category cards | `CategoryCards` | `SPOTLIGHT.categories` |
| 4 | Trending: New / Best selling / UK used tabs | `TrendingTabs` | Newest, best sellers from order history, UK used stock |
| 5 | Shop by brand | `BrandGrid` | `src/data/brands.ts` |
| 6 | Best Deals | `ProductRow` | Biggest real discounts |
| 7 | Flash Offers + New Arrivals banners | `OfferBanners` | |
| 8 | Recommended for You | `ProductRow` | Accessories and audio |
| 9 | Ideas for Your Next Upgrade | `UpgradeIdeas` | Live product counts |
| 10 | Swap & Sell and UK-used cards | `OfferCards` | Swap card text = Admin → Settings → Home promo card; "iPhones from GH₵…" = cheapest UK-used iPhone |
| 11 | Deal of the Day | `DealSpotlight` | `SPOTLIGHT.dealOfTheDay` |
| 12 | Deals of the Day | `ProductRow` | A different set every day |
| 13 | Swap & save banner | `SwapPromo` | "Up to GH₵…" from the same trade-in estimator as `/swap` |
| 14 | Exclusive Deals + newsletter | `DealsAndNewsletter` | |

**To change what the home page promotes**, edit the `SPOTLIGHT` object at the top of `src/server/services/merchandising.ts` (product slugs for slides, categories, ideas, Deal of the Day). If a product there is missing or sold out it is skipped or replaced automatically, so the page never shows something that can't be bought.

The home page re-renders every hour (`revalidate = 3600`) so the daily deals rotate, and immediately when an admin edits products, prices or stock.

---

## Architecture

```text
src/
├── app/
│   ├── (store)/                 # Storefront pages (shared header/footer layout)
│   │   ├── page.tsx             #   home
│   │   ├── shop/  product/[slug]/  cart/  checkout/  checkout/success/
│   │   ├── swap/  track-order/  wishlist/  compare/
│   │   ├── login/  register/  account/  forgot-password/  reset-password/
│   │   └── about/  faq/  contact/  policies/[slug]/
│   ├── admin/
│   │   ├── login/               # Staff sign-in
│   │   ├── (portal)/            # Auth-guarded portal pages
│   │   └── actions.ts           # Server Actions; each re-checks the role and validates input
│   ├── api/v1/                  # REST route handlers (thin: parse → service → JSON)
│   ├── layout.tsx  globals.css  sitemap.ts  robots.ts  manifest.ts  not-found.tsx
├── server/                      # Server-only code (guarded by `import "server-only"`)
│   ├── db/                      #   store.ts (mock DB), migrations.ts, ids.ts, seed/
│   ├── services/                #   catalog, orders, payments, swaps, users, reviews,
│   │                            #   messages, notify, settings, marketing, analytics,
│   │                            #   merchandising, media
│   ├── auth/                    #   password (scrypt), token (HMAC), session
│   ├── http.ts  errors.ts       #   API envelope, error mapping, rate limiting
├── lib/                         # Pure code shared by server and browser:
│                                #   types, schemas (zod), pricing, money, trade-in,
│                                #   product (card mapping), format, store-info
├── features/                    # Browser state (zustand): cart, wishlist, compare,
│                                #   session, toasts, product actions
├── components/                  # UI by area: home, layout, product, shop, cart,
│                                #   checkout, track, swap, account, admin, content, ui
├── data/brands.ts               # Brand logos for the home page
└── proxy.ts                     # Fast route guard for /admin and /account (Next 16 "proxy")
tests/                           # Vitest suites
design/                          # Design explorations (not part of the app build)
public/images/                   # products/, brands/, flyers/, logos
```

**Layering rules**

- **`app/` stays thin.** Pages and route handlers call `server/services`; services own every business rule.
- **`lib/` is shared and pure.** For example `quote()` in `lib/pricing.ts` prices the cart preview in the browser *and* the real order on the server, so they can't disagree.
- **`server/db/store.ts` is the only persistence seam.** Swap it for a real database and nothing above it changes.
- **Browser state is not trusted.** Cart prices in the browser are for display only; checkout re-prices everything on the server.

**Rendering and caching**

- Storefront pages are static or prerendered; product pages are generated at build time for every product.
- The home page revalidates hourly; admin edits and new orders call `revalidatePath` so changes show at once.
- All API responses are `Cache-Control: no-store`.

---

## Data model and migrations

Types live in `src/lib/types.ts`. The main records:

| Record | Key fields |
| :--- | :--- |
| `Product` | slug, name, brand, category, condition, status (active/draft/archived), images, colours, variants, specs, tags, featured, warrantyMonths |
| `ProductVariant` | label (e.g. "256GB · eSIM"), price, compareAtPrice (makes it "on sale"), stock, sku |
| `Order` | number (`TA-…`), customer, lines, subtotal, discount, deliveryFee, total, coupon, delivery, payment, status, timeline, channel (online / in_store) |
| `SwapRequest` | number (`SW-…`), type (swap/sell), device (model, storage, grade, battery, issues), estimate, quote, status |
| `User` | name, email, phone, role (customer/staff/admin), passwordHash, disabled |
| `Review` | rating, title, body, verified purchase, status (pending/approved/rejected) |
| Others | Coupon, Subscriber, ContactMessage, OutboxMessage, AuditEntry, PasswordResetToken, StoreSettings |

**Categories:** phones, laptops (laptops and computers), tablets, audio, wearables, accessories, gaming.

**The mock database** (`src/server/db/store.ts`) keeps everything in `.data/db.json`:

- Every write takes a lock that works **across processes** (Next.js runs several workers), re-reads the latest file, applies the change to a copy and commits only if it succeeds.
- Every read notices if another worker changed the file and reloads it.
- On a read-only filesystem it falls back to memory, so **connect a real database before production**.

**Migrations** (`src/server/db/migrations.ts`) upgrade old data step by step and never delete it. The current schema is **version 5**:

| Step | Change |
| :--- | :--- |
| v1 → v2 | Reviews, contact inbox, notification outbox, settings, password-reset tokens; orders get a channel |
| v2 → v3 | Models with "+" in the name (e.g. Galaxy S25+) get their own slug and ids instead of clashing with the base model |
| v3 → v4 | Adds the products from techassure's Instagram flyers (Nov–Dec 2026) and archives the models they replaced |
| v4 → v5 | Moves product photos from `/images/catalog/` to `/images/products/` so browsers fetch the re-cut images |

To add a migration: add a step to `steps`, bump `SCHEMA_VERSION` in `store.ts` and `version` in `seed/index.ts`, and add a test in `tests/features.test.ts`.

---

## Business rules

- **Prices and stock are decided on the server.** Checkout sends only product ids, variant ids and quantities. The server re-prices each line, checks stock, applies the coupon, calculates delivery and reserves the units in one transaction. Cancelling an order puts the stock back.
- **Order states:** `pending → confirmed → processing → ready` (pickup) or `out_for_delivery` → `delivered`. Any open order can be cancelled; invalid moves are rejected. Paid MoMo orders confirm automatically.
- **Delivery:** pickup is free; delivery fees are per region with a free-delivery threshold, all editable in **Admin → Settings**. The threshold applies after discounts.
- **Coupons:** percent or fixed, minimum spend, expiry and usage limits. A fixed discount never exceeds the subtotal.
- **In-store sales** (Admin → Orders → New) are recorded as paid and handed over, deduct stock, and don't text the customer.
- **Reviews** need a signed-in customer, one per product, and go to moderation. Ratings are calculated only from approved reviews; nothing is invented.
- **Trade-in estimates** (`src/lib/trade-in.ts`) use a value table by model and storage, a condition factor, and deductions for low battery health and faults. Final quotes are confirmed in store.
- **Money** is handled in pesewas internally (`lib/money.ts`) so totals never drift.

---

## Security

| Concern | How it's handled |
| :--- | :--- |
| Passwords | scrypt hashes with per-user salt |
| Sessions | HMAC-signed, httpOnly, SameSite cookie (`ta_session`); disabled users are signed out on their next request |
| Access control | `proxy.ts` does a quick cookie check; the admin layout and **every** Server Action check the role again against the database. The last active admin can't be demoted or disabled |
| Account discovery | Login takes the same time whether or not the account exists; forgot-password always gives the same answer |
| Password reset | Single-use links that expire after 30 minutes; tokens are stored hashed; reset links are hidden from staff in the outbox |
| Order lookup | Tracking needs the order number **and** the phone number used at checkout |
| Input | Every API body and form is validated with zod |
| Abuse | Rate limits on login, checkout, contact and other write endpoints |
| Forms | All fall back to POST, so nothing sensitive ends up in a URL even before JavaScript loads |
| Exports | CSV exports escape values that spreadsheets would run as formulas |
| Headers | `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`; `/admin` is `noindex` |
| Audit | Admin actions are written to the activity log |

---

## REST API

Base path **`/api/v1`**. Successful responses are `{ "data": … }`; errors are `{ "error": { "code", "message", "details" } }` with a matching HTTP status.

| Method | Path | Auth | Notes |
| :--- | :--- | :--- | :--- |
| GET | `/products` | – | `q, category, brand, condition, min, max, sort, page, pageSize` |
| GET | `/products/{slug}` | – | Full product with variants and specs |
| GET | `/products/{slug}/reviews` | – | Approved reviews |
| POST | `/products/{slug}/reviews` | Customer | Goes to moderation |
| POST | `/orders` | – | Checkout. Rate limited. Returns the order number |
| POST | `/orders/track` | – | `{ number, phone }` |
| POST | `/swaps` | – | Trade-in or sell request |
| POST | `/coupons/validate` | – | `{ code, subtotal }` |
| POST | `/newsletter` | – | `{ email }` |
| POST | `/contact` | – | Delivered to Admin → Messages |
| POST | `/auth/login`, `/auth/register`, `/auth/logout` | – | Sets or clears the session cookie |
| POST | `/auth/forgot`, `/auth/reset` | – | Password reset |
| GET | `/auth/me` | Any | Current user or `null` |
| GET | `/account/orders`, `/account/swaps` | Customer | The user's history |
| PATCH / POST | `/account/profile`, `/account/password` | Customer | Self-service |
| GET | `/admin/export/{orders\|customers\|subscribers}` | Staff | CSV download |
| GET | `/health` | – | Liveness check |

Example:

```bash
curl "http://localhost:3000/api/v1/products?category=phones&brand=Apple&sort=price-asc"
```

---

## Admin portal

Sign in at **`/admin/login`**.

| Page | What staff do there |
| :--- | :--- |
| **Dashboard** | Revenue, orders, average order value, order pipeline, top products, low-stock alerts |
| **Orders** | Search and filter, move orders through the status workflow, record payments, print invoices |
| **Orders → New** | Record a walk-in sale at the counter |
| **Products** | Create and edit products, variants (price, old price, stock, SKU), colours, specs, gallery, status. Archive instead of delete when orders exist |
| **Inventory** | Adjust stock quickly; see what's low |
| **Swaps** | Inspect trade-in requests, send a quote, accept or reject |
| **Customers** | Everyone who has ordered, with a full history page each |
| **Reviews** | Approve or reject customer reviews |
| **Messages** | Contact-form inbox and the SMS/email outbox |
| **Marketing** | Coupons and newsletter subscribers (CSV export) |
| **Users** (admin) | Create staff, change roles, disable accounts |
| **Settings** (admin) | Delivery fees per region, free-delivery threshold, the home page promo card |
| **Activity** (admin) | Who changed what, and when |

Staff can do orders, swaps, stock and messages; products, prices, coupons, settings, users and the activity log are admin-only.

---

## Catalogue, prices and images

**Where it comes from.** `src/server/db/seed/catalog.ts` holds the starting catalogue: 53 products across Apple, Samsung, Dell, Acer, Beats, Harman Kardon, JBL and Sony.

- Lines marked `// flyer` use **techassure's own published prices** from its Instagram price flyers (iPhone 18 Pro Max, Galaxy Z Fold7 and S26 Ultra, iPad Pro M5, iPad Air M4, MacBook Pro M5 Pro and M6, iMac M4, Dell XPS 13, Acer Nitro V, Apple Watch Ultra 4 and Series 12, Beats Solo Pro, Onyx Studio 9, PS5 Slim, iPhone 14 and others).
- **Every other price is a market estimate** (iStoreGH and Jiji listings, late 2026). The JBL Tune 520BT price (GH₵850) is an estimate because the post showed none.
- **Confirm all prices in Admin → Products before launch.**

**Images** live in `public/images/products/` as square transparent PNGs (1000×1000, product filling about 88%). They are official manufacturer renders (Apple, Samsung, Sony, Dell, Acer, JBL, Harman Kardon) with backgrounds removed and edges cleaned. Using manufacturer imagery for products you resell is common practice, but **check each brand's terms or replace them with your own photos** before going live. Logos, flyers and app icons are techassure's own.

**Adding a product photo yourself:**

1. Start from a PNG with a transparent or plain white background.
2. Make it square with the product centred, for example with ImageMagick:

   ```bash
   magick input.png -trim +repage -resize 880x880 -gravity center -background none -extent 1000x1000 public/images/products/my-product.png
   ```

3. Pick it in **Admin → Products → Gallery**.

Images are served through `next/image`, so browsers cache them for hours. If you replace a file **under the same name**, use a new file name instead, or visitors will keep seeing the old picture for a while.

---

## Design explorations

Everything in `design/` is reference material, not part of the app build.

| Folder | What it is | How to view |
| :--- | :--- | :--- |
| `design/homepage-concepts/` | All homepage rounds: 10 editorial concepts, 6 reference-based designs, 10 combined designs, and the final pick (`00-final.mjs`: design 03 Ocean with the design 02 slider) | `node design/homepage-concepts/build.mjs`, then serve the folder and open `preview.html` |
| `design/header-concepts/` | 10 top bar and header options, each at desktop width and in a phone frame | `node design/header-concepts/build.mjs`, then serve the folder and open `index.html` |
| `design/exports/` | Early Figma exports | Open the PNGs |

To serve a folder locally:

```bash
python3 -m http.server 4101 --directory design/header-concepts
```

---

## Testing and quality

```bash
npm run check
```

33 Vitest tests cover:

| Area | What's checked |
| :--- | :--- |
| Auth | Token signing and tampering, expiry, password hashing |
| Pricing | No float drift, delivery fees and free threshold, coupons (caps, expiry, limits) |
| Trade-in | Estimates by grade, unknown devices |
| Orders | Server-side prices, stock reservation, no overselling, coupon use, MoMo auto-confirm, status rules, restock on cancel, tracking with phone, in-store sales |
| Accounts | Password reset single use, no account discovery, disabled users, last admin protected |
| Reviews and settings | Only approved reviews count, no duplicates; settings drive delivery fees |
| Data | Every migration step, unique slugs and ids, safe concurrent writes across workers |

TypeScript is strict, and ESLint uses the Next.js rules.

---

## Troubleshooting

| Problem | Fix |
| :--- | :--- |
| **Old images or styles still showing** | Hard refresh: **Cmd + Shift + R** (Mac) or **Ctrl + Shift + R** (Windows). If that isn't enough, open DevTools, right-click reload and choose *Empty Cache and Hard Reload* |
| **`npm run start` says "Could not find a production build"** | Run `npm run build` first |
| **Build fails with "next/font/google queries have exactly one entry"** | A rare, temporary Turbopack font-loading error. Run `npm run build` again |
| **Port 3000 is busy** | Stop the other process, or run `npm run start -- -p 3001` |
| **Signed out after changing `.env.local`** | Expected if `SESSION_SECRET` changed |
| **Want fresh demo data** | `npm run db:reset` |
| **A seeded password doesn't work** | Check it has no `#` in `.env.local`, then `npm run db:reset` |

---

## Deployment

Any Node.js host works (Vercel, Render, Railway, a VPS).

1. Set `SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL` and the `SEED_*` passwords.
2. **Connect a real database first.** The mock store writes to the local disk, which most hosts wipe or make read-only.
3. Build with `npm run build` and serve with `npm run start` (or your host's Next.js preset).
4. Point the domain at it and check `/sitemap.xml`, `/robots.txt` and `/api/v1/health`.

---

## Roadmap: real integrations

| Mock today | Replace with | Where to change it |
| :--- | :--- | :--- |
| JSON file database | Postgres (Neon or Supabase) with Drizzle or Prisma | `src/server/db/` |
| Payments marked paid instantly | Paystack or Hubtel (MoMo and card) with webhooks | `src/server/services/payments.ts` |
| Notification outbox | SMS (Hubtel, Arkesel), WhatsApp, email (Resend) | `deliver()` in `src/server/services/notify.ts` |
| Images from `/public` | Object storage (S3, R2, Cloudinary) with uploads in the product editor | `src/server/services/media.ts`, `ProductForm` |
| In-memory rate limiter | Redis or Upstash | `src/server/http.ts` |
| — | Analytics and error tracking (e.g. Sentry) | — |

---

## Before going live: checklist

- [ ] Confirm every product price and stock level in Admin → Products
- [ ] Review the policy pages (`src/components/content/policies.ts`): warranty lengths, 7-day returns, privacy, terms
- [ ] Confirm the Facebook and X links in `src/lib/store-info.ts` point to the right pages
- [ ] Replace or clear the product images as each brand's terms require
- [ ] Connect a real database, payments and SMS
- [ ] Set strong `SESSION_SECRET` and change all demo passwords; remove the demo customer
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the real domain
- [ ] Run `npm run check` and `npm run build` with no errors

---

<div align="center">

© techassure · Techassure Limited · Accra &amp; Kumasi, Ghana

</div>
