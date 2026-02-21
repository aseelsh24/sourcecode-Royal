-- Royal Wear - RLS and Storage policies (T4)
-- Run after: supabase/schema.sql

begin;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_roles ar
    where ar.user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

create or replace function public.matches_order_lookup(order_code text, phone text)
returns boolean
language sql
stable
as $$
  select
    public.is_admin()
    or (
      nullif(current_setting('request.order_code', true), '') is not null
      and nullif(current_setting('request.phone', true), '') is not null
      and current_setting('request.order_code', true) = order_code
      and current_setting('request.phone', true) = phone
    );
$$;

revoke all on function public.matches_order_lookup(text, text) from public;
grant execute on function public.matches_order_lookup(text, text) to anon, authenticated, service_role;

alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.profiles enable row level security;
alter table public.admin_roles enable row level security;

drop policy if exists products_public_read_published on public.products;
create policy products_public_read_published
on public.products
for select
to anon, authenticated
using (is_published = true or public.is_admin());

drop policy if exists products_admin_write on public.products;
create policy products_admin_write
on public.products
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists product_variants_public_read_of_published_products on public.product_variants;
create policy product_variants_public_read_of_published_products
on public.product_variants
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_variants.product_id
      and (p.is_published = true or public.is_admin())
  )
);

drop policy if exists product_variants_admin_write on public.product_variants;
create policy product_variants_admin_write
on public.product_variants
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists product_images_public_read_of_published_products on public.product_images;
create policy product_images_public_read_of_published_products
on public.product_images
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.products p
    where p.id = product_images.product_id
      and (p.is_published = true or public.is_admin())
  )
);

drop policy if exists product_images_admin_write on public.product_images;
create policy product_images_admin_write
on public.product_images
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists orders_guest_create on public.orders;
create policy orders_guest_create
on public.orders
for insert
to anon, authenticated
with check (
  customer_name is not null
  and phone is not null
  and order_code is not null
);

drop policy if exists orders_read_admin_or_verified_lookup on public.orders;
create policy orders_read_admin_or_verified_lookup
on public.orders
for select
to anon, authenticated
using (public.matches_order_lookup(order_code, phone));

drop policy if exists orders_admin_update_delete on public.orders;
create policy orders_admin_update_delete
on public.orders
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists orders_admin_delete on public.orders;
create policy orders_admin_delete
on public.orders
for delete
to authenticated
using (public.is_admin());

drop policy if exists order_items_guest_create on public.order_items;
create policy order_items_guest_create
on public.order_items
for insert
to anon, authenticated
with check (
  exists (
    select 1
    from public.orders o
    where o.id = order_items.order_id
  )
);

drop policy if exists order_items_read_admin_or_verified_lookup on public.order_items;
create policy order_items_read_admin_or_verified_lookup
on public.order_items
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_items.order_id
      and public.matches_order_lookup(o.order_code, o.phone)
  )
);

drop policy if exists order_items_admin_update_delete on public.order_items;
create policy order_items_admin_update_delete
on public.order_items
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists order_items_admin_delete on public.order_items;
create policy order_items_admin_delete
on public.order_items
for delete
to authenticated
using (public.is_admin());

drop policy if exists profiles_self_read_or_admin on public.profiles;
create policy profiles_self_read_or_admin
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_self_write_or_admin on public.profiles;
create policy profiles_self_write_or_admin
on public.profiles
for all
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

drop policy if exists admin_roles_admin_read on public.admin_roles;
create policy admin_roles_admin_read
on public.admin_roles
for select
to authenticated
using (public.is_admin());

drop policy if exists admin_roles_admin_write on public.admin_roles;
create policy admin_roles_admin_write
on public.admin_roles
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Storage policies for bucket: product-images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'product-images'
  and exists (
    select 1
    from public.product_images pi
    join public.products p on p.id = pi.product_id
    where pi.storage_path = storage.objects.name
      and p.is_published = true
  )
);

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'product-images'
  and public.is_admin()
);

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'product-images'
  and public.is_admin()
)
with check (
  bucket_id = 'product-images'
  and public.is_admin()
);

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'product-images'
  and public.is_admin()
);

commit;
