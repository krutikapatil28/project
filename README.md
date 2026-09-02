# Veeha Collections — Website & Admin Dashboard

A full jewellery e-commerce site: React (Vite) storefront + a password-protected
`/admin` dashboard, backed by Supabase (database, auth, file storage) and
Razorpay (payments), deployed on Vercel (static hosting + serverless API
routes).

---

## 1. Run it locally

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

```bash
npm run build     # production build → dist/
npm run preview   # serve that build locally
```

---

## 2. Environment variables

Create a `.env` file in the project root (never commit this file — it's
already in `.gitignore`):

```bash
# Supabase (database, auth, storage) — safe to expose in the browser,
# access is controlled by Row Level Security policies, not secrecy.
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key

# Supabase (server-side only — used by /api/* serverless functions, e.g.
# order confirmation emails and Shadowfax/Shiprocket shipment booking).
# Project Settings → API → same Project URL, and the "service_role secret"
# key. NEVER put this in a VITE_ variable — it bypasses Row Level Security.
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key

# Razorpay — the Key ID is public (browser-safe), the Key Secret is NOT.
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=your-secret-key
```

- `VITE_`-prefixed vars are bundled into the browser JS by Vite — only put
  values here that are safe for anyone to see.
- `RAZORPAY_KEY_SECRET` is read only inside `api/create-order.js` and
  `api/verify-payment.js` (Vercel serverless functions), which run
  server-side — it never reaches the browser.
- When deploying, set the same variables in **Vercel → Project → Settings →
  Environment Variables** (see §5). Vercel doesn't read your local `.env`.

---

## 3. Supabase setup

The app expects these tables to already exist (create them via the
Supabase SQL Editor or Table Editor, with Row Level Security policies
matching your desired access rules):

| Table | Purpose |
|---|---|
| `products` | Product catalog (used by both storefront and admin) |
| `profiles` | One row per signed-up customer (name, etc.) |
| `addresses` | Saved shipping addresses per customer |
| `wishlist_items` | Customer wishlist (product_id, user_id) |
| `orders` | Placed orders |
| `admin_users` | User IDs allowed to log into `/admin` |
| `site_content` | Key/value store for editable homepage sections (hero, about, testimonials, Instagram, category banners) |

And two Storage buckets, both set to **Public**:

| Bucket | Used for |
|---|---|
| `product-images` | Product photos uploaded from Admin → Products |
| `site-images` | Homepage content photos (Hero Banner, About, Instagram, Category Banners) |

**To create a bucket:** Supabase Dashboard → Storage → New bucket → name
it exactly as above → toggle **Public bucket** on.

**To add a bucket via SQL instead** (also needs read/upload policies):

```sql
insert into storage.buckets (id, name, public) values ('site-images', 'site-images', true);

create policy "Public read site-images" on storage.objects
  for select using (bucket_id = 'site-images');

create policy "Public upload site-images" on storage.objects
  for insert with check (bucket_id = 'site-images');
```

> A bucket being "Public" and having a SELECT policy are two different
> settings — you need both, or the browser-facing public image URL
> (`getPublicUrl`) will fail even though the file exists.

**To make an account an admin:** insert a row into `admin_users` with that
user's `id` (from `auth.users`, i.e. their Supabase Auth UUID) — that's
what `/admin/login` checks against.

---

## 4. Razorpay — going from test keys to live keys

The app already reads Razorpay credentials purely from environment
variables (`src/lib/razorpay.js`, `api/create-order.js`,
`api/verify-payment.js`) — **no code changes are needed** to switch from
test to live. It's entirely a matter of which keys you put in the env vars.

1. **Complete KYC / activation in Razorpay.** Log into
   [dashboard.razorpay.com](https://dashboard.razorpay.com) — your account
   needs to be fully activated (business details, bank account, PAN/GST as
   applicable) before Live mode is unlocked. Razorpay reviews this, it's
   not instant.
2. **Generate Live keys.** Once activated: Dashboard → toggle from **Test
   Mode** to **Live Mode** (top-right switch) → Settings → API Keys →
   Generate Live Key. This gives you a `rzp_live_...` Key ID and a Key
   Secret (shown once — copy it immediately).
3. **Update environment variables** — replace the three Razorpay vars:
   - `VITE_RAZORPAY_KEY_ID` → the new `rzp_live_...` id
   - `RAZORPAY_KEY_ID` → same live id (server side)
   - `RAZORPAY_KEY_SECRET` → the new live secret
   Do this in **Vercel → Settings → Environment Variables** for your
   production deployment (and in your local `.env` only if you intend to
   test locally with live keys — not recommended; use test keys locally).
4. **Redeploy.** Env var changes require a new deployment to take effect
   (Vercel → Deployments → ⋯ → Redeploy, or just push a commit).
5. **Test with a real small transaction** before announcing you're live —
   live mode uses real money and real bank settlement, unlike test mode.

Keep your **test keys** (`rzp_test_...`) for local development so you
never accidentally charge a real card while coding.

---

## 5. Deploying to Vercel

### First-time setup

1. Push this project to a GitHub repository (see §6 if you need the git
   commands).
2. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import
   that GitHub repo.
3. Vercel auto-detects Vite; leave the build settings as default
   (`npm run build`, output directory `dist`).
4. Before the first deploy, add all environment variables from §2 under
   **Environment Variables** (set them for Production, and separately for
   Preview if you want preview deployments to work too).
5. Click **Deploy**.

### Every deploy after that

Vercel redeploys automatically on every push to your connected branch
(usually `main`) — see §6 for the git commands. You can also trigger a
manual redeploy from the Vercel dashboard (useful right after changing an
environment variable, since existing deployments don't pick up new env
vars on their own).

---

## 6. Pushing this updated code to Vercel via GitHub

If the project is already connected to GitHub + Vercel (auto-deploy on
push), from the project folder:

```bash
git add .
git commit -m "Fix testimonials responsiveness, add toasts, hero slider, admin mobile nav"
git push origin main
```

Vercel picks up the push automatically and starts a new deployment — watch
its progress in the Vercel dashboard under **Deployments**.

**If this is the first time connecting the project:**

```bash
git init
git remote add origin https://github.com/<your-username>/<your-repo>.git
git add .
git commit -m "Initial commit"
git branch -M main
git push -u origin main
```

Then follow §5's "First-time setup."

**If you'd rather deploy straight from your machine without GitHub**
(Vercel CLI):

```bash
npm install -g vercel
vercel login
vercel        # first deploy, follow the prompts
vercel --prod # promote to production
```

---

## 7. Performance & handling growth (more traffic, more images)

A few things worth knowing about how this app already scales, plus what
was changed to help it scale further:

- **Hosting already load-balances itself.** Vercel's static hosting and
  serverless functions (`/api/*`) run on a global CDN/edge network and
  scale automatically per-request — there's no single server that gets
  "slow" under load the way a traditional VPS would. The two things that
  actually matter for a site like this are (a) how much work each page
  does, and (b) how much data (mainly images) it has to move — both
  addressed below.
- **Admin dashboard is now a separate, lazily-loaded bundle.** Storefront
  visitors no longer download any admin dashboard code — it's fetched
  only when someone actually navigates to `/admin`. This shrinks the JS
  the average shopper downloads.
- **Uploaded images are now compressed client-side before upload**
  (`src/lib/imageCompression.js`) — resized to a sane max dimension and
  re-encoded, before ever reaching Supabase Storage. This matters
  specifically because you'll keep adding product/banner photos over
  time: smaller stored files means faster page loads for every visitor
  and less Supabase storage/bandwidth used per photo, without a visible
  quality difference at the sizes photos are actually displayed on the
  site.
- **Product images lazy-load** (`loading="lazy"`) so a product grid with
  50+ items doesn't force the browser to download every photo up front —
  only images near the viewport load. The first hero banner slide loads
  eagerly (it's above the fold), the rest lazily.
- **Static assets are cached aggressively** (`vercel.json`) — Vite gives
  every built file a content hash in its filename, so it's safe to tell
  browsers/CDNs to cache them for a full year; a new deploy naturally
  produces new filenames.
- **If you outgrow the free tiers:** Supabase's paid plans add connection
  pooling headroom and higher storage/bandwidth limits; Vercel's paid
  plans raise serverless function limits. Neither requires any code
  changes here — it's a dashboard upgrade on their end.
- **If image storage volume becomes the real bottleneck** (thousands of
  photos), consider Supabase's built-in image transformation API to serve
  resized variants on the fly instead of storing multiple sizes yourself,
  or a dedicated image CDN (e.g. Cloudinary/Imgix) — both are drop-in
  swaps for the `getPublicUrl` calls in `ProductsContext.jsx` /
  `SiteContentContext.jsx`, not a rewrite.

---

## 8. What's where

```
src/
  admin/            Admin dashboard pages (lazy-loaded, /admin/*)
  components/       Shared storefront UI (Header, Hero, ProductCard, etc.)
  context/          React Context providers — Auth, Cart, Wishlist,
                     Products, Orders, Checkout, SiteContent, Toast,
                     AdminAuth
  lib/              supabaseClient.js, razorpay.js, imageCompression.js
  pages/            One file per storefront route
  index.css         All design tokens + styles, mobile-first
api/
  create-order.js    Razorpay order creation (serverless, server-side keys)
  verify-payment.js  Razorpay signature verification (serverless)
```

### Design tokens

| Token | Value |
|---|---|
| Maroon (primary) | `#6f2532` |
| Cream (background) | `#fff3ea` |
| Rose (accent/muted) | `#ce949e` |
| Display font | Playfair Display |
| Body font | Poppins |

### Responsiveness breakpoints

- **≥901px** — full desktop layout
- **641–900px** — tablet: 2-column grids, stacked hero, admin drawer nav
- **≤640px** — mobile: single-column stacks, hamburger nav, full-width cards
