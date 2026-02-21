# Royal Wear — User Guide (Admin + Operations)

This guide explains how to set up, run, and operate **Royal Wear** (Next.js + Supabase) after the build.

---

## 1) Quick overview
- **Store type:** Kids & Newborn clothing store
- **Language:** Arabic RTL
- **Currency:** Yemeni Rial (YER)
- **Delivery cities:** صنعاء، عمران، حجة، الحديدة، المحويت
- **Payments:** عند الاستلام / تحويل / محفظة
- **Free delivery banner:** Enabled

---

## 2) Local setup (Developer / Operator)

### Requirements
- Node.js LTS (recommended)
- Supabase project (cloud)
- Git

### Environment variables
Create `.env.local` from `.env.example` and set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; never expose to client)

### Run the app
```bash
npm install
npm run dev
```

### Lint / Build
```bash
npm run lint
npm run build
npm start
```

---

## 3) Supabase setup (Database + Storage)

### 3.1 Create a Supabase project
- Create a new project in Supabase.
- Copy URL and ANON KEY to `.env.local`.

### 3.2 Run SQL migrations
In Supabase SQL Editor (or migration workflow), run:
1) `schema.sql`
2) `rls.sql`
3) `seed.sql` (optional)

### 3.3 Storage bucket for product images
Create a bucket:
- **Name:** `product-images`
- Public read: enabled for published images (per policy)
- Admin write: restricted

> Policies are enforced in `rls.sql` / storage policies section.

---

## 4) Admin access

### 4.1 Create an admin user
1) Sign up/login using Supabase Auth.
2) In DB, assign admin role:
- Insert into `admin_roles` with the user id, or set profile flag depending on implementation.

### 4.2 Admin dashboard
- URL: `/admin`
- Features:
  - Products management
  - Variants & stock
  - Images upload & ordering
  - Orders list + status updates

---

## 5) Managing products (Admin)

### 5.1 Create a product
Required fields (typical):
- Arabic title (اسم المنتج)
- Description (وصف)
- Price (YER)
- Compare-at price (اختياري)
- Category (مثلاً: مواليد / أطفال / عروض)
- Gender (أولاد/بنات/كلاهما)
- Age group (مواليد / 0-12m / 1-3y / 4-7y …)
- Published toggle

### 5.2 Variants
Add variants by:
- Size (مثل: 0-3m, 3-6m, S, M…)
- Color (أبيض، وردي…)
- SKU (اختياري لكن مفيد)
- Stock quantity

**Best practice**
- Keep stock accurate to avoid cancellations.
- Use low-stock alerts (if implemented).

### 5.3 Images
- Upload multiple images.
- Set a cover image (first image).
- Reorder to show best image first.
- Remove outdated images.

---

## 6) Order flow (Customer → Admin)

### 6.1 Customer checkout
- Customer selects items → cart → checkout as **guest**.
- Customer provides:
  - Name, phone, city, address, notes
  - Payment method (COD/Transfer/Wallet)
- System generates **order_code** (shown on success page).

### 6.2 WhatsApp follow-up
Success page includes WhatsApp button with a prefilled message containing:
- order_code
- items summary
- total amount
- city & delivery info

### 6.3 Admin fulfillment
In `/admin/orders`:
- View order details and items.
- Update status:
  - `new` → `confirmed` → `shipped` → `delivered`
  - or set `canceled`

---

## 7) Order tracking (Customer)
- Customer goes to `/track`
- Enters:
  - `order_code`
  - `phone`
- System shows:
  - Current status
  - Important timestamps (if implemented)

**Privacy**
- Only show minimal customer data.
- Validate order ownership server-side.

---

## 8) Content & UX tips (for conversion)
- Use clear product photos and consistent lighting.
- Add “مقاس/Size Guide” (later) to reduce returns.
- Keep “توصيل مجاني” and “الدفع عند الاستلام” visible.
- Promote category cards on home page.

---

## 9) Deployment (Vercel)
1) Push your repo to GitHub.
2) Create a Vercel project connected to the repo.
3) Add env vars in Vercel (same as `.env.local`).
4) Deploy.

**Post-deploy checks**
- Browse `/`, `/products`, product page, `/cart`, `/checkout`, `/track`.
- Place a test order.
- Confirm order appears in `/admin/orders`.

---

## 10) Troubleshooting
- **Images not loading:** check bucket public access + policies + image URLs.
- **Permission errors:** verify RLS policies; ensure admin role is set correctly.
- **Checkout fails:** check env vars + server logs + Zod validation errors.
- **RTL issues:** ensure `dir="rtl"` set in root layout and CSS doesn’t override direction.

---
