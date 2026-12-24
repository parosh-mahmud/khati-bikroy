# খাঁটি বিক্রয় · KhatiBikroy

E-commerce web app for selling authentic Bangladeshi products (fish, chicken, duck, milk, eggs, mustard oil) at **khatibikroy.com**.

One Next.js app holds both the storefront and the backend (REST API + admin panel).

## Stack

| Layer | Tech |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Turbopack) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 (theme tokens in `src/app/globals.css`) |
| Fonts | Hind Siliguri (Bangla body), Galada (Bangla display), Inter (Latin) |
| Database | Prisma 7 ORM + PostgreSQL (`@prisma/adapter-pg`) |
| Validation | Zod |
| Cart | Zustand, persisted in `localStorage` |
| Admin auth | JWT session cookie (jose) + bcrypt passwords |

## Getting started

```bash
npm install                 # also runs `prisma generate`
cp .env.example .env        # then edit secrets (AUTH_SECRET, ADMIN_PASSWORD, phone numbers)
npm run db:migrate          # create tables (needs DATABASE_URL → a Postgres DB; `npx prisma dev` gives a local one)
npm run db:seed             # admin user (products come from the migrations)
npm run dev                 # http://localhost:3000
```

Admin panel: <http://localhost:3000/admin>. Sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` (as seeded).

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js dev server / production build (runs `prisma migrate deploy` first) / production server |
| `npm run db:migrate` | Apply schema changes (`prisma migrate dev`) |
| `npm run db:seed` | Create the first admin user (safe to re-run) |
| `npm run db:studio` | Browse the database in Prisma Studio |
| `npm run db:reset` | Drop and recreate the DB, then seed |
| `npm run typecheck` / `lint` | TypeScript / ESLint |

## Project structure

```
prisma/
  schema.prisma          Category, Product, ProductVariant, ProductImage, Order, OrderItem, AdminUser, Subscriber
  seed.ts                first admin user
src/
  proxy.ts               guards /admin and /api/admin (Next 16 "proxy" = old middleware)
  app/
    (shop)/              storefront (header/footer layout)
      page.tsx           home: hero stories, categories, best sellers, banners, per-category rows
      products/          all products + search (?q=)
      collection/[slug]/ category page
      product/[slug]/    product page with size picker, quick COD order modal, phone/WhatsApp order
      cart/ checkout/    cart and checkout (no account needed)
      order/[orderNo]/   order confirmation
      track-order/       order tracking by order no + phone
      [slug]/            info pages (about, contact, faq, policies) — text in src/content/pages.ts
    admin/
      login/             admin sign-in
      (panel)/           dashboard, orders (+status), products (CRUD + photo upload), categories + subcategories
      actions.ts         Server Actions for all admin mutations
    api/
      products, products/[slug], categories     public catalogue (GET)
      orders (POST), orders/track (GET)         checkout + tracking
      newsletter (POST)
      admin/upload (POST)                       image upload (admin only)
    uploads/[file]/      serves uploaded images
  components/
    art/                 original SVG illustrations (products, village scene) used until real photos are uploaded
    shop/                storefront UI
    admin/               admin UI
  lib/
    db.ts                Prisma client
    data.ts              cached catalogue queries ("use cache" + cacheTag("catalog"))
    orders.ts            order validation + creation (prices re-read from DB, stock decremented)
    auth.ts              admin session helpers
    site.ts              store settings: name, phone, WhatsApp, delivery charges, free-shipping threshold
    format.ts            ৳ / Bangla digit formatting, phone normalisation
  store/cart.ts          client cart
```

## Key behaviour

- **Ordering**: cash on delivery only. Customers give name, phone and address, with no sign-up. Delivery charge depends on area (inside or outside Jashore) and is free above the threshold in `src/lib/site.ts`.
- **Prices are never trusted from the browser**: `/api/orders` reloads variant prices and stock from the DB inside a transaction.
- **Stock**: deducted when an order is placed and restored when an admin cancels the order.
- **Phone orders**: Admin → Orders → **+ New order** saves orders taken by phone, WhatsApp or Facebook to the same `Order` table as website orders. `Order.source` tells them apart for reporting.
- **Invoices**: every order has a printable A4 invoice (customer copy + office copy) at `/admin/orders/<id>/invoice`. It opens automatically after an admin creates an order.
- **Payments**: `Order.paidAmount` holds the money received so far; paid / partly paid / unpaid and the due amount are derived from it (`paymentStatus()`, `orderDue()` in `lib/site.ts`).
- **Orders PDF**: Admin → Orders → **Download PDF** opens a printable report of every order matching the current filters.
- **Buying list**: `/admin/orders/buying` adds up kg, litres and pieces for unsent orders. Amounts are read from the size label (`২ কেজি`, `১ ডজন`), see `src/lib/order-summary.ts`. The orders PDF and Excel file include the same summary.
- **Customers**: one record per phone number, created by every order. Typing a known number in New order fills in the saved details. `/admin/customers` has filters and a CSV export.
- **Admins**: whoever signs in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` is a super admin and can add, disable, reset or delete other admins at `/admin/admins`. Every admin request re-checks the account in the database, so those changes apply immediately.
- **Caching**: catalogue pages are prerendered and cached. Admin edits call `updateTag("catalog")`, so the store updates right away.
- **Images**: products with no uploaded photo show an SVG illustration (choose its type and colour in the admin product form).

## Going to production

1. **Vercel**: create a Postgres DB (Vercel → Storage → Neon, or Prisma Postgres) and connect it to the project, so `DATABASE_URL` (and `DATABASE_URL_UNPOOLED`) are set for Build and Runtime. Add the other env vars from `.env.example`. Every deploy runs `prisma migrate deploy`. Seed once from your PC: put the production `DATABASE_URL` in `.env` and run `npm run db:seed`.
2. Product photos uploaded in the admin are stored in Postgres (`UploadedImage`) and served from `/uploads/<name>` with long-lived caching. For a very large catalogue, move them to object storage by changing `src/app/api/admin/upload/route.ts`.
3. Set strong `AUTH_SECRET` and `ADMIN_PASSWORD`, plus the real `NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_WHATSAPP` and `NEXT_PUBLIC_SITE_URL`.
4. Suggested next steps: SMS order confirmation, courier API (Pathao / Steadfast / RedX), bKash/Nagad payments, rate limiting on `/api/orders`, Facebook Pixel.
