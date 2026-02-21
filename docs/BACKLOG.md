# Royal Wear — Product Backlog (User Stories)

**Project:** Royal Wear (Kids & Newborn clothing)  
**Locale:** Arabic (RTL)  
**Currency:** Yemeni Rial (YER)  
**Delivery cities:** صنعاء، عمران، حجة، الحديدة، المحويت  
**Payment methods:** عند الاستلام / تحويل / محفظة  
**Banner:** توصيل مجاني

---

## How to use this backlog
- **MVP first:** Build and ship the smallest version that can sell: catalog → cart → checkout → order management.
- Each story includes **Acceptance Criteria (AC)** and **Definition of Done (DoD)**.
- Suggested priority labels: **P0 (MVP)**, **P1 (Soon)**, **P2 (Later)**.

---

## Epic A — Foundations & Design System

### US-A1 (P0) — RTL storefront shell
**As a** shopper  
**I want** the store to be Arabic RTL with a clean layout  
**So that** browsing feels natural and trustworthy.

**AC**
- `html` has `lang="ar"` and `dir="rtl"`.
- Consistent navbar + footer on all pages.
- Banner shows “توصيل مجاني”.
- Mobile-first responsive layout.

**DoD**
- Home loads under 2s on local dev.
- `npm run lint` passes.

---

### US-A2 (P0) — Basic pages scaffold
**As a** shopper  
**I want** basic pages (Home, Products, Cart, Checkout)  
**So that** I can navigate the store.

**AC**
- Pages exist: `/`, `/products`, `/cart`, `/checkout`.
- Navigation links work.
- Empty states are clear.

**DoD**
- No console errors during navigation.

---

## Epic B — Data Model & Security (Supabase)

### US-B1 (P0) — Products schema
**As an** admin  
**I want** product tables with variants and images  
**So that** I can manage inventory accurately.

**AC**
- Tables: `products`, `product_variants`, `product_images`.
- `products` includes `title_ar`, `description_ar`, `slug`, `price_yer`, `compare_at_yer`, `is_published`, `category`, `gender`, `age_group`.
- `product_variants` supports `size`, `color`, `sku`, `stock`.
- Indexes on `slug`, `is_published`, and filtering fields.

**DoD**
- SQL migrations run cleanly.
- Seed data inserts successfully.

---

### US-B2 (P0) — Orders schema
**As a** store owner  
**I want** orders and order items stored  
**So that** I can fulfill purchases and track status.

**AC**
- Tables: `orders`, `order_items`.
- `orders` includes: `order_code`, `customer_name`, `phone`, `city`, `address`, `notes`, `payment_method`, `status`.
- `order_items` includes: `product_id`, `variant_id`, `qty`, `unit_price_yer`, `line_total_yer`.

**DoD**
- Can create an order with multiple items via API or server action.

---

### US-B3 (P0) — RLS security
**As a** store owner  
**I want** RLS policies  
**So that** data is protected even if the frontend is bypassed.

**AC**
- Public can read **published** products only.
- Only admins can create/update/delete products, variants, images.
- Guests can create orders and order_items.
- Order reading is allowed for:
  - Admins, or
  - A user who provides `order_code + phone` (via server-side validation).
- Storage bucket policies: public read for published product images; admin write.

**DoD**
- Manual tests confirm access restrictions (public vs admin).

---

## Epic C — Admin Dashboard

### US-C1 (P0) — Admin login and role gate
**As an** admin  
**I want** a protected admin area  
**So that** only authorized users can manage the store.

**AC**
- `/admin` requires Supabase Auth.
- Users must have `admin` role in `admin_roles` table (or profile flag).
- Unauthorized users are redirected.

**DoD**
- Role checks happen server-side.

---

### US-C2 (P0) — Product CRUD
**As an** admin  
**I want** to create and edit products  
**So that** I can keep the catalog updated.

**AC**
- Create product with slug generation + validation.
- Edit: title, description, price, compare-at, category, tags, publish toggle.
- Delete/Archive is safe (soft delete or disabled state).

**DoD**
- Forms validate via Zod.
- Errors are visible and non-blocking.

---

### US-C3 (P0) — Variants & stock
**As an** admin  
**I want** to manage product variants and stock  
**So that** customers can buy available items only.

**AC**
- Add/edit variants: size/color/sku/stock.
- Prevent adding to cart if stock=0.
- Low stock indicator in admin list.

**DoD**
- Stock updates reflected immediately on product page.

---

### US-C4 (P0) — Product images
**As an** admin  
**I want** to upload and manage product images  
**So that** the store looks professional.

**AC**
- Upload multiple images to Supabase Storage.
- Reorder images (drag/drop or up/down).
- Delete images.
- First image acts as cover.

**DoD**
- No broken images after reorder/delete.

---

### US-C5 (P0) — Orders management
**As an** admin  
**I want** to view and update order statuses  
**So that** fulfillment is organized.

**AC**
- List orders with filters by status, city, date.
- Status transitions: `new → confirmed → shipped → delivered` (and `canceled` anytime).
- View order details (items + totals).

**DoD**
- Status updates stored and visible on refresh.

---

## Epic D — Storefront (Customer Experience)

### US-D1 (P0) — Product listing with search & filters
**As a** shopper  
**I want** to search and filter products  
**So that** I find the right item quickly.

**AC**
- Search by title.
- Filters: category, price range, gender, age group, size, color.
- Sorting: newest, price low-high, price high-low.
- Pagination or infinite scroll.

**DoD**
- Query is server-side, fast, and cached where possible.

---

### US-D2 (P0) — Product detail page
**As a** shopper  
**I want** product details with variants  
**So that** I choose size/color confidently.

**AC**
- Gallery with cover + thumbnails.
- Variant selector; shows available stock.
- Price + compare-at shown clearly.
- “Add to cart” disabled if out of stock.

**DoD**
- SEO: title/description metadata populated.

---

### US-D3 (P0) — Cart
**As a** shopper  
**I want** a cart that keeps items  
**So that** I can checkout later.

**AC**
- Add/remove items.
- Update quantity (bounded by stock).
- Persist cart in `localStorage`.
- Show subtotal in YER.

**DoD**
- Cart state is resilient across refresh.

---

### US-D4 (P0) — Guest checkout
**As a** shopper  
**I want** a quick checkout without creating an account  
**So that** I can place an order easily.

**AC**
- Fields: name, phone, city (restricted to 5 cities), address, notes.
- Payment method selection: COD / Transfer / Wallet.
- On submit: create order + items, return `order_code`.
- Success page shows order code + next steps.

**DoD**
- Validation (Zod) + clear error messages.

---

### US-D5 (P0) — WhatsApp quick order
**As a** shopper  
**I want** a WhatsApp button  
**So that** I can confirm order or ask questions fast.

**AC**
- Button appears on success page and product page.
- Message includes order_code, items summary, total, delivery city.

**DoD**
- Works on mobile and desktop.

---

### US-D6 (P0) — Order tracking
**As a** shopper  
**I want** to track my order  
**So that** I know its status.

**AC**
- `/track` page asks for `order_code` + phone.
- Shows current status + timestamp.
- Does not leak other customer data.

**DoD**
- Server-side validation before fetch.

---

## Epic E — Quality, SEO, Analytics, Ops

### US-E1 (P1) — SEO & sharing
**As a** store owner  
**I want** SEO metadata and OpenGraph  
**So that** products look good on social media.

**AC**
- Dynamic metadata for products.
- OG image strategy (basic static OG acceptable for MVP).
- Sitemap/robots.

**DoD**
- Lighthouse SEO baseline improved.

---

### US-E2 (P1) — Performance & images
**As a** shopper  
**I want** fast pages and optimized images  
**So that** the store feels smooth.

**AC**
- Use Next Image where possible.
- Lazy load, WebP, responsive sizes.

**DoD**
- Home and listing load fast on 3G simulation (approx).

---

### US-E3 (P1) — Audit logs (admin actions)
**As a** store owner  
**I want** audit logs  
**So that** I can track changes.

**AC**
- Log product edits and status changes with user + timestamp.

---

### US-E4 (P2) — Coupons and promotions
**As a** store owner  
**I want** coupons  
**So that** I can run promotions.

**AC**
- Coupon apply at checkout.
- Admin CRUD for coupons.

---

### US-E5 (P2) — Customer accounts (optional)
**As a** shopper  
**I want** an account to view orders  
**So that** repeat buying is easier.

**AC**
- Auth + profile + order history.

---
