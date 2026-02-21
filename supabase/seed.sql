-- Royal Wear - Seed data (T3)
-- Run after schema.sql

begin;

-- Sample categories represented in products.category:
-- newborn, boys-sets, girls-dresses, sleepwear, accessories

insert into public.products (
  slug,
  title_ar,
  description_ar,
  price_yer,
  compare_at_yer,
  category,
  gender,
  age_group,
  is_published
)
values
  (
    'newborn-cotton-set-beige',
    'طقم قطن مواليد - بيج',
    'طقم ناعم للمواليد مناسب للاستخدام اليومي.',
    8500,
    9800,
    'newborn',
    'unisex',
    '0-3m',
    true
  ),
  (
    'boys-summer-set-blue',
    'طقم صيفي اولادي - ازرق',
    'طقم خفيف ومريح للاطفال مناسب للخروج.',
    12000,
    14500,
    'boys-sets',
    'boys',
    '2-4y',
    true
  ),
  (
    'girls-floral-dress-pink',
    'فستان بناتي مورد - وردي',
    'فستان انيق للمناسبات بقماش مريح.',
    15000,
    17800,
    'girls-dresses',
    'girls',
    '4-6y',
    true
  ),
  (
    'kids-sleepwear-stripes',
    'بيجامة اطفال مخططة',
    'بيجامة قطنية مناسبة للنوم طوال العام.',
    9700,
    null,
    'sleepwear',
    'unisex',
    '6-8y',
    true
  )
on conflict (slug) do update
set
  title_ar = excluded.title_ar,
  description_ar = excluded.description_ar,
  price_yer = excluded.price_yer,
  compare_at_yer = excluded.compare_at_yer,
  category = excluded.category,
  gender = excluded.gender,
  age_group = excluded.age_group,
  is_published = excluded.is_published,
  updated_at = timezone('utc', now());

insert into public.product_variants (product_id, size, color, sku, stock)
values
  (
    (select id from public.products where slug = 'newborn-cotton-set-beige'),
    'NB',
    'beige',
    'RW-NB-BEG-001',
    18
  ),
  (
    (select id from public.products where slug = 'newborn-cotton-set-beige'),
    '0-3M',
    'cream',
    'RW-NB-CRM-002',
    12
  ),
  (
    (select id from public.products where slug = 'boys-summer-set-blue'),
    '2-3Y',
    'blue',
    'RW-BS-BLU-001',
    10
  ),
  (
    (select id from public.products where slug = 'boys-summer-set-blue'),
    '3-4Y',
    'navy',
    'RW-BS-NVY-002',
    8
  ),
  (
    (select id from public.products where slug = 'girls-floral-dress-pink'),
    '4-5Y',
    'pink',
    'RW-GD-PNK-001',
    9
  ),
  (
    (select id from public.products where slug = 'girls-floral-dress-pink'),
    '5-6Y',
    'rose',
    'RW-GD-RSE-002',
    6
  ),
  (
    (select id from public.products where slug = 'kids-sleepwear-stripes'),
    '6-7Y',
    'multi',
    'RW-SW-MLT-001',
    14
  ),
  (
    (select id from public.products where slug = 'kids-sleepwear-stripes'),
    '7-8Y',
    'gray',
    'RW-SW-GRY-002',
    11
  )
on conflict (sku) do update
set
  stock = excluded.stock,
  updated_at = timezone('utc', now());

insert into public.product_images (product_id, storage_path, alt_ar, sort_order)
values
  (
    (select id from public.products where slug = 'newborn-cotton-set-beige'),
    'products/newborn-cotton-set-beige/cover.jpg',
    'صورة طقم مواليد بيج',
    0
  ),
  (
    (select id from public.products where slug = 'newborn-cotton-set-beige'),
    'products/newborn-cotton-set-beige/detail-1.jpg',
    'تفاصيل القماش',
    1
  ),
  (
    (select id from public.products where slug = 'boys-summer-set-blue'),
    'products/boys-summer-set-blue/cover.jpg',
    'صورة طقم صيفي اولادي ازرق',
    0
  ),
  (
    (select id from public.products where slug = 'girls-floral-dress-pink'),
    'products/girls-floral-dress-pink/cover.jpg',
    'صورة فستان بناتي وردي',
    0
  ),
  (
    (select id from public.products where slug = 'kids-sleepwear-stripes'),
    'products/kids-sleepwear-stripes/cover.jpg',
    'صورة بيجامة اطفال مخططة',
    0
  )
on conflict (storage_path) do update
set
  alt_ar = excluded.alt_ar,
  sort_order = excluded.sort_order;

commit;
