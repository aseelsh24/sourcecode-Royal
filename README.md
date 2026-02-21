# Royal Wear

Royal Wear is an Arabic RTL storefront starter built with Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui.

## Tech Stack
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase (Auth + Postgres + Storage)

## Project Structure
```text
src/
  app/
    page.tsx
    products/page.tsx
    cart/page.tsx
    checkout/page.tsx
    health/page.tsx
    admin/page.tsx
  components/
    layout/
    shared/
    ui/
  lib/
    supabase/
      client.ts
      server.ts
```

## Supabase Setup
1. Create a Supabase project at https://supabase.com.
2. Open project settings and copy:
   - Project URL
   - Anon public key
   - Service role key
3. Copy `.env.example` to `.env.local`.
4. Fill these values in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only, never expose on the client)

5. Run the app and check health:
   - `http://localhost:3000/health`

## Admin Access
- Route: `http://localhost:3000/admin`
- Access requires:
  - authenticated Supabase user session
  - user exists in `public.admin_roles`
- Example SQL to grant admin role:
```sql
insert into public.admin_roles (user_id, role)
values ('<SUPABASE_AUTH_USER_UUID>', 'admin')
on conflict (user_id) do update set role = excluded.role;
```

## Admin Product CRUD
- List products: `/admin/products`
- Create product: `/admin/products/new`
- Edit product: `/admin/products/{id}`
- Features included:
  - slug generation + uniqueness handling
  - publish/unpublish toggle
  - server-side validation with Zod

## Commands
```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

For checks:
```bash
npm run lint
npm run build
npm run start
```
