-- Royal Wear - Core schema (T3)
-- Target: Supabase Postgres

begin;

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_ar text not null,
  description_ar text,
  price_yer numeric(12, 2) not null check (price_yer >= 0),
  compare_at_yer numeric(12, 2) check (compare_at_yer is null or compare_at_yer >= price_yer),
  category text not null,
  gender text not null check (gender in ('unisex', 'boys', 'girls', 'newborn')),
  age_group text not null check (age_group in ('0-3m', '3-6m', '6-12m', '1-2y', '2-4y', '4-6y', '6-8y')),
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  color text not null,
  sku text not null unique,
  stock integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint product_variants_size_color_unique unique (product_id, size, color)
);

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null unique,
  alt_ar text,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  phone text not null check (char_length(phone) >= 7),
  city text not null check (city in ('sanaa', 'amran', 'hajjah', 'al_hudaydah', 'al_mahwit')),
  address text not null,
  notes text,
  payment_method text not null check (payment_method in ('cod', 'transfer', 'wallet')),
  status text not null default 'new' check (status in ('new', 'confirmed', 'shipped', 'delivered', 'canceled')),
  subtotal_yer numeric(12, 2) not null default 0 check (subtotal_yer >= 0),
  delivery_fee_yer numeric(12, 2) not null default 0 check (delivery_fee_yer >= 0),
  total_yer numeric(12, 2) not null check (total_yer >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint orders_totals_match check (total_yer = subtotal_yer + delivery_fee_yer)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_title_snapshot text not null,
  variant_snapshot jsonb not null default '{}'::jsonb,
  qty integer not null check (qty > 0),
  unit_price_yer numeric(12, 2) not null check (unit_price_yer >= 0),
  line_total_yer numeric(12, 2) not null,
  created_at timestamptz not null default timezone('utc', now()),
  constraint order_items_total_match check (line_total_yer = qty * unit_price_yer)
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'manager')),
  created_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists product_variants_set_updated_at on public.product_variants;
create trigger product_variants_set_updated_at
before update on public.product_variants
for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create index if not exists idx_products_is_published on public.products (is_published);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_gender on public.products (gender);
create index if not exists idx_products_age_group on public.products (age_group);
create index if not exists idx_products_price_yer on public.products (price_yer);
create index if not exists idx_products_created_at on public.products (created_at desc);

create index if not exists idx_product_variants_product_id on public.product_variants (product_id);
create index if not exists idx_product_variants_stock on public.product_variants (stock);

create index if not exists idx_product_images_product_id on public.product_images (product_id);
create index if not exists idx_product_images_sort_order on public.product_images (product_id, sort_order);

create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_city on public.orders (city);
create index if not exists idx_orders_phone on public.orders (phone);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

create index if not exists idx_order_items_order_id on public.order_items (order_id);
create index if not exists idx_order_items_product_id on public.order_items (product_id);
create index if not exists idx_order_items_variant_id on public.order_items (variant_id);

commit;
