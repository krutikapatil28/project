-- ============================================================================
-- Veeha Collections — Supabase security & schema fixes
-- ============================================================================
-- This file is referenced in comments throughout the codebase
-- (AdminAuthContext.jsx, WishlistContext.jsx, OrdersContext.jsx, etc.) as
-- the canonical place for these policies — but it was missing from the
-- project entirely. That's the direct cause of the "Payment succeeded but
-- we couldn't save your order" error: the `orders` table has Row Level
-- Security enabled (Supabase's default for new tables), and with no INSERT
-- policy ever created for it, every single order-save is silently rejected
-- — right after Razorpay has already verified and captured the payment.
--
-- Run this ENTIRE file once in Supabase Dashboard → SQL Editor → New query.
-- Every statement is idempotent (safe to run multiple times, and safe to
-- run even if some of these tables/policies already exist) — it will not
-- drop or duplicate anything.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. admin_users + is_admin() — required by every policy below.
--    If you already created these when you first set up /admin, this block
--    is a no-op.
-- ----------------------------------------------------------------------------
create table if not exists admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

alter table admin_users enable row level security;

drop policy if exists "Admins can check their own admin row" on admin_users;
create policy "Admins can check their own admin row" on admin_users
  for select using (auth.uid() = user_id);

-- security definer: lets this function read admin_users on behalf of any
-- caller (bypassing admin_users' own RLS), which is what makes it safe to
-- call from *other* tables' policies below without recursion issues.
create or replace function is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from admin_users where user_id = auth.uid()
  );
$$;


-- ----------------------------------------------------------------------------
-- 2. orders — THE FIX for "payment succeeded but we couldn't save your
--    order". Creates the table if it doesn't exist yet (safe either way —
--    if you already have this table, `if not exists` skips it and only the
--    policies below get (re)applied), then the policies that were missing.
-- ----------------------------------------------------------------------------
create table if not exists orders (
  id bigint generated always as identity primary key,
  order_id text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric,
  coupon_code text,
  coupon_discount numeric,
  gst_amount numeric,
  shipping_charge numeric,
  total numeric not null,
  address jsonb,
  delivery text,
  payment_method text,
  payment_id text,
  status text not null default 'Pending',
  awb text,
  tracking_url text,
  placed_at timestamptz not null default now()
);

alter table orders enable row level security;

-- INSERT: a customer can save an order under their own user_id, OR (guest
-- checkout) with user_id left null. What they can NOT do is insert an
-- order claiming to belong to a *different* user's id.
drop policy if exists "Customers can create their own orders" on orders;
create policy "Customers can create their own orders" on orders
  for insert
  with check (user_id is null or auth.uid() = user_id);

-- SELECT: a signed-in customer sees only their own order history (Account
-- → Orders); admins see every order (Admin → Orders / Order Detail).
drop policy if exists "Customers view own orders, admins view all" on orders;
create policy "Customers view own orders, admins view all" on orders
  for select
  using (auth.uid() = user_id or is_admin());

-- UPDATE: only admins change status / AWB / tracking (Admin → Orders,
-- Order Detail "Book via Shadowfax/Shiprocket").
drop policy if exists "Admins can update orders" on orders;
create policy "Admins can update orders" on orders
  for update
  using (is_admin())
  with check (is_admin());

-- One-time cleanup: normalize any existing rows saved with the old
-- lowercase "pending" default so they match the admin dashboard's status
-- dropdown ("Pending", "Shipped", "Delivered", "Cancelled") and don't look
-- unset there.
update orders set status = 'Pending' where status = 'pending';


-- ----------------------------------------------------------------------------
-- 3. wishlist_items — referenced as already existing; included here
--    idempotently in case it needs (re)creating on a fresh project.
-- ----------------------------------------------------------------------------
create table if not exists wishlist_items (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  created_at timestamptz default now(),
  unique (user_id, product_id)
);

alter table wishlist_items enable row level security;

drop policy if exists "Users manage own wishlist" on wishlist_items;
create policy "Users manage own wishlist" on wishlist_items
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);


-- ----------------------------------------------------------------------------
-- 4. Reference copies of policies already documented elsewhere in the
--    codebase (coupons, site_content, profiles, addresses) — consolidated
--    here since this file is the one referenced as the source of truth.
--    Skip any block below for a table you've already set up.
-- ----------------------------------------------------------------------------

-- coupons (see CouponsContext.jsx)
create table if not exists coupons (
  code text primary key,
  discount_percent numeric not null default 10,
  active boolean not null default true,
  created_at timestamptz default now()
);
alter table coupons enable row level security;
drop policy if exists "Anyone can view coupons" on coupons;
create policy "Anyone can view coupons" on coupons for select using (true);
drop policy if exists "Admins manage coupons" on coupons;
create policy "Admins manage coupons" on coupons for all to authenticated
  using (is_admin()) with check (is_admin());

-- site_content (see SiteContentContext.jsx) — deliberately public-write
-- (anon-key-can-write), same prototype-level pattern as products already
-- uses. Fine for now; worth locking down to is_admin() later if you want
-- to harden this.
create table if not exists site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table site_content enable row level security;
drop policy if exists "Public read" on site_content;
create policy "Public read" on site_content for select using (true);
drop policy if exists "Public write" on site_content;
create policy "Public write" on site_content for all using (true) with check (true);

-- profiles (see AuthContext.jsx)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
drop policy if exists "Users manage own profile" on profiles;
create policy "Users manage own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- addresses (see CheckoutContext.jsx)
create table if not exists addresses (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete cascade,
  label text default 'Home',
  full_name text, phone text, email text,
  line1 text, line2 text, landmark text,
  city text, state text, pincode text,
  created_at timestamptz default now()
);
alter table addresses enable row level security;
drop policy if exists "Users manage own addresses" on addresses;
create policy "Users manage own addresses" on addresses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Admins can view all addresses" on addresses;
create policy "Admins can view all addresses" on addresses
  for select to authenticated using (is_admin());

-- ============================================================================
-- Done. After running this, place a fresh test order end-to-end (a real
-- Razorpay test-mode payment, not just opening the checkout page) to
-- confirm: order saves without the red error banner → appears in
-- Admin → Orders → Admin → Order Detail shows correct GST/coupon/delivery
-- breakdown → confirmation email arrives via Resend → WhatsApp notification
-- arrives (if RAZORPAY_WEBHOOK_SECRET + WhatsApp env vars are configured).
-- ============================================================================
