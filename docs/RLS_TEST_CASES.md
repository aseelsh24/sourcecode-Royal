# Royal Wear - RLS Manual Test Cases (T4)

Run these after:
1. `supabase/schema.sql`
2. `supabase/seed.sql`
3. `supabase/rls.sql`

Use Supabase SQL Editor with role switching (`anon`, `authenticated`, `service_role`) or test via API clients.

## 1) Public read published products only

1. As `anon`, run:
```sql
select id, slug, is_published from public.products order by created_at desc;
```
Expected: only rows with `is_published = true`.

2. As `authenticated` non-admin, run same query.
Expected: only published rows.

3. As admin user (exists in `public.admin_roles`), run same query.
Expected: published and unpublished rows.

## 2) Admin-only write for products/variants/images

1. As `authenticated` non-admin:
```sql
insert into public.products (
  slug, title_ar, price_yer, category, gender, age_group, is_published
) values (
  'blocked-write-test', 'منتج اختبار', 1000, 'newborn', 'unisex', '0-3m', false
);
```
Expected: denied by RLS.

2. As admin `authenticated`, run same insert.
Expected: success.

3. Repeat for:
- `public.product_variants`
- `public.product_images`
Expected: non-admin denied, admin allowed.

## 3) Guest can create orders and order_items

1. As `anon`, insert order:
```sql
insert into public.orders (
  order_code, customer_name, phone, city, address, payment_method,
  subtotal_yer, delivery_fee_yer, total_yer
) values (
  'RW-T4-TEST-001', 'عميل تجريبي', '777000111', 'sanaa',
  'عنوان اختبار', 'cod', 5000, 0, 5000
);
```
Expected: success.

2. As `anon`, insert item linked to created order:
```sql
insert into public.order_items (
  order_id, product_id, variant_id, product_title_snapshot,
  variant_snapshot, qty, unit_price_yer, line_total_yer
)
select
  o.id,
  p.id,
  v.id,
  p.title_ar,
  jsonb_build_object('size', v.size, 'color', v.color),
  1,
  p.price_yer,
  p.price_yer
from public.orders o
join public.products p on p.slug = 'newborn-cotton-set-beige'
join public.product_variants v on v.product_id = p.id
where o.order_code = 'RW-T4-TEST-001'
limit 1;
```
Expected: success.

## 4) Order reading: admin OR verified `order_code + phone`

1. As `anon` without request settings:
```sql
select * from public.orders where order_code = 'RW-T4-TEST-001';
```
Expected: 0 rows (not authorized).

2. As `anon` with wrong lookup:
```sql
select set_config('request.order_code', 'RW-T4-TEST-001', true);
select set_config('request.phone', '700000000', true);
select * from public.orders where order_code = 'RW-T4-TEST-001';
```
Expected: 0 rows.

3. As `anon` with correct lookup:
```sql
select set_config('request.order_code', 'RW-T4-TEST-001', true);
select set_config('request.phone', '777000111', true);
select * from public.orders where order_code = 'RW-T4-TEST-001';
```
Expected: returns the row.

4. For order items:
```sql
select set_config('request.order_code', 'RW-T4-TEST-001', true);
select set_config('request.phone', '777000111', true);
select * from public.order_items where order_id = (
  select id from public.orders where order_code = 'RW-T4-TEST-001'
);
```
Expected: returns linked items.

5. As admin, query any order without setting request values.
Expected: readable.

## 5) Storage policies for `product-images`

1. Ensure bucket exists:
```sql
select id, name, public from storage.buckets where id = 'product-images';
```
Expected: row exists and `public = true`.

2. As non-admin authenticated, try upload/update/delete object in `product-images`.
Expected: denied.

3. As admin authenticated, try upload/update/delete object in `product-images`.
Expected: allowed.

4. Public read:
- Object mapped in `public.product_images.storage_path` and linked to published product should be readable.
- Object not linked to a published product should be denied by policy.
