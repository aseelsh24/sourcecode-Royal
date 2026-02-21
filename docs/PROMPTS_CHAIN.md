# Royal Wear — Codex 5.3 Prompt Chain (Vibe Coding)

This file provides a step-by-step chain of prompts to build **Royal Wear** end-to-end with **Codex 5.3**.
Use **Codex-Spark** for quick UI edits; use **Codex 5.3** for DB/RLS, flows, and complex fixes.

---

## Global constants (include in every prompt)
- Store: **Royal Wear**
- Language: **Arabic RTL**
- Currency: **YER**
- Cities: **صنعاء، عمران، حجة، الحديدة، المحويت**
- Payment: **COD / Transfer / Wallet**
- Banner: **توصيل مجاني**
- Stack: **Next.js App Router + TS + Tailwind + shadcn/ui + Supabase + Zod + Vercel**

---

## Universal ticket prompt template
Copy this template for any ticket:

```text
You are GPT-5.3-Codex acting as a senior full-stack engineer.

Context:
- Project: Royal Wear (Arabic RTL e-commerce)
- Currency: YER
- Cities: صنعاء، عمران، حجة، الحديدة، المحويت
- Payments: COD / Transfer / Wallet
- Stack: Next.js App Router + TS + Tailwind/shadcn + Supabase (Postgres/Auth/Storage) with RLS + Zod

Ticket:
[Describe feature + acceptance criteria]

Rules:
- First list the files you will create/modify.
- Then provide code changes (full contents for new files).
- Then provide commands to run and verify.
- Keep secrets server-only; no leaking service role.
- Ensure RLS and server-side checks for sensitive operations.

Output:
1) Plan
2) Files changed
3) Code
4) Commands
5) Verification checklist
```

---

# Ticket Prompts (in build order)

## T1 — Bootstrap (RTL shell + shadcn)
```text
Ticket Goal:
- Create Next.js App Router TS project.
- Configure Tailwind + shadcn/ui.
- Global RTL (html dir="rtl" lang="ar").
- Site shell: top free-delivery banner, Navbar, Footer.
- Pages: /, /products, /cart, /checkout (placeholders).
- Add .env.example with Supabase placeholders.
- Add README with commands and structure.
```

---

## T2 — Supabase wiring (client/server)
```text
Ticket Goal:
- Add lib/supabase/server.ts and lib/supabase/client.ts.
- Read env vars safely:
  NEXT_PUBLIC_SUPABASE_URL
  NEXT_PUBLIC_SUPABASE_ANON_KEY
  SUPABASE_SERVICE_ROLE_KEY (server only)
- Add /health page that performs a minimal Supabase request and displays status.
- Update README with Supabase setup steps.
```

---

## T3 — Database schema (products, variants, images, orders)
```text
Ticket Goal:
- Provide schema.sql for:
  products, product_variants, product_images,
  orders, order_items,
  profiles, admin_roles
- Include indexes and constraints.
- Include seed.sql with sample categories and sample products.
```

---

## T4 — RLS policies (security)
```text
Ticket Goal:
- Provide rls.sql for robust RLS:
  - Public read published products only
  - Admin-only write for products/variants/images
  - Guest can create orders and order_items
  - Order reading only for admin OR verified ownership (order_code + phone)
- Include Storage policies for product-images bucket:
  - public read for published product images
  - admin write only
- Provide manual test cases to validate access.
```

---

## T5 — Admin auth & role gate
```text
Ticket Goal:
- Implement /admin area protected by Supabase Auth.
- Add role gate: only users in admin_roles can access.
- Add redirect for unauthorized users.
```

---

## T6 — Admin Product CRUD
```text
Ticket Goal:
- Admin pages to create/edit/list products.
- Slug generation + uniqueness validation.
- Publish toggle.
- Zod validation for forms.
```

---

## T7 — Variants & Stock management
```text
Ticket Goal:
- Admin UI to manage variants (size/color/sku/stock).
- Prevent checkout/add-to-cart beyond stock.
- Low stock indicator.
```

---

## T8 — Image upload & ordering (Supabase Storage)
```text
Ticket Goal:
- Admin UI to upload multiple images to product-images bucket.
- Reorder images and delete.
- Set cover image (first).
- Ensure safe URLs and cleanup.
```

---

## T9 — Storefront listing (search + filters)
```text
Ticket Goal:
- /products page: server-side search + filters:
  category, price range, gender, age group, size, color.
- Sorting and pagination.
- Fast queries with indexes.
```

---

## T10 — Product details page
```text
Ticket Goal:
- /product/[slug] page:
  - Gallery
  - Variant selection
  - Stock display
  - Add to cart
  - Related products
- SEO metadata from product data.
```

---

## T11 — Cart + Guest Checkout + Order create
```text
Ticket Goal:
- Cart state (localStorage) + UI.
- Checkout form: name, phone, city (restricted list), address, notes, payment_method.
- Create order + order_items in Supabase, generate order_code.
- Success page with WhatsApp prefilled message.
- Zod validation and errors.
```

---

## T12 — Order tracking + Admin orders
```text
Ticket Goal:
- /track page: order_code + phone.
- Server-side verification; show status and basic summary.
- Admin: list orders, filter, view details, update status.
```

---

## T13 — SEO, performance, polish
```text
Ticket Goal:
- Add metadata, OG tags, sitemap/robots.
- Image optimization.
- Better empty/loading states.
```

---

## T14 — Testing & Deploy
```text
Ticket Goal:
- Add basic E2E flow test (optional).
- Vercel deployment instructions + env var checklist.
- Post-deploy smoke test checklist.
```

---

## Fix-it prompt (when something breaks)
Use this when you get an error from dev server or lint:

```text
You are GPT-5.3-Codex. Debug and fix this issue.

Context:
- Next.js App Router + TS + Tailwind/shadcn + Supabase
- Arabic RTL

Here is the error output:
[PASTE TERMINAL OUTPUT]

Requirements:
- Identify root cause
- Provide minimal code changes
- List files changed
- Provide commands to verify
```
