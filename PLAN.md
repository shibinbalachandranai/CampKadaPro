# CampKada — Full Admin Dashboard Implementation Plan
# Reviewed by: SE Leader, Vijeesh (UI/UX), Software Architect

---

## Tech Additions

| Package | Purpose |
|---|---|
| `next-auth@5.0.0-beta.25` | Admin auth — pin exact version, no caret |
| `bcryptjs` + `@types/bcryptjs` | Hash single admin password in env var |
| `@vercel/blob` | Image uploads (Vercel CDN) |
| `slugify` | Auto-generate slugs from names |
| `@dnd-kit/core` + `@dnd-kit/sortable` | Drag-to-reorder images in ImageUploader (Phase 4) |
| shadcn/ui | Admin UI primitives (Dialog, Table, Tabs, Badge, Sheet, Toast) |

Install:
```bash
npm install next-auth@5.0.0-beta.25 bcryptjs @vercel/blob slugify @dnd-kit/core @dnd-kit/sortable
npm install -D @types/bcryptjs
npx shadcn@latest init   # then add components as needed
```

> **shadcn/ui + Tailwind v4 note:** shadcn/ui uses CSS variables. Run a spike with one
> component (Dialog) before wiring the full admin to confirm compatibility with the
> project's Tailwind v4 `@theme {}` setup.

---

## New Environment Variables

```
AUTH_SECRET=                 # openssl rand -base64 32
ADMIN_EMAIL=                 # e.g. admin@campkada.com
ADMIN_PASSWORD_HASH=         # bcrypt hash — generate with scripts/hash-password.ts
BLOB_READ_WRITE_TOKEN=       # Vercel project → Storage → Blob tab
```

---

## Database: Collections After Migration

| Collection | Model File | Status |
|---|---|---|
| `enquiries` | `lib/models/Enquiry.ts` | Existing — unchanged |
| `products` | `lib/models/Product.ts` | New |
| `rentals` | `lib/models/Rental.ts` | New |
| `services` | `lib/models/Service.ts` | New |

> **Categories dropped from a separate collection** (all reviewers agreed — premature for
> 6–8 items per section). Store category as a plain `String` field on each model.
> Manage allowed values via `lib/constants/categories.ts`. Migrate to a collection
> only if per-category metadata (banner, description) is needed in Phase 3+.

---

## Revised Data Models

### Image shape (all three models)
Store as objects, not bare strings — Next.js `<Image>` needs width/height; accessibility needs alt:
```ts
images: [{ url: String, alt: String, width: Number, height: Number }]
```

### `lib/models/Product.ts`
```ts
slug, name, description, price, inStock,
images: [{ url, alt, width, height }],
category: String,
tags: [String],
status: { type: String, enum: ['active','draft','archived'], default: 'active' },
previousSlugs: [String]   // 301 redirect support if slug changes
```
Indexes: `slug` (unique), `category`, `name + description` (text)

### `lib/models/Rental.ts`
```ts
slug, name, description, pricePerDay, available,
images: [{ url, alt, width, height }],
category: String,
tags: [String],
status: { type: String, enum: ['active','draft','archived'], default: 'active' },
previousSlugs: [String]
```
Indexes: `slug` (unique), `category`

### `lib/models/Service.ts`
```ts
slug, name, description,
difficulty: enum ['beginner','intermediate','advanced'],
duration: String,
price: Number,               // needed for Phase 2 Booking
maxGroupSize: Number,        // needed for Phase 2 Booking
images: [{ url, alt, width, height }],
highlights: [String],
category: String,
status: { type: String, enum: ['active','draft','archived'], default: 'active' },
previousSlugs: [String]
```
Index: `slug` (unique)

---

## Phase Sequencing

```
Phase 0  (models + seed — no deploy)
  ↓
Phase 1  (auth + middleware)          ← Deploy together with Phase 2+3
  ↓
Phase 2+3  (data layer + API routes)  ← Develop in parallel, deploy as one release
  ↓
Phase 4  (admin UI)
  ↓
Phase 5  (cleanup + production checklist)
```

> **Deploy strategy (SE Leader):** Collapse Phases 0–3 into one production deploy.
> Deploying auth alone before the data layer creates a functional intermediate state
> with no value. Ship 0+1+2+3 together after the seed script runs against Atlas.

---

## Phase 0 — Infrastructure

### 0.1 — `lib/constants/categories.ts`
```ts
export const PRODUCT_CATEGORIES  = ['Tents & Shelters','Rooftop Tents','Vehicle Recovery',
  'Vehicle Accessories','Seating & Comfort','Lighting','Technical Gear'] as const

export const RENTAL_CATEGORIES   = ['Tents','Kayaking','Climbing','Snow Sports',
  'Navigation','Power'] as const

export const SERVICE_CATEGORIES  = ['Trekking','Climbing','Cycling','Expedition',
  'Water Sports','Photography'] as const
```

### 0.2 — Update `types/index.ts`

```ts
export interface ImageAsset {
  url: string
  alt: string
  width: number
  height: number
}

export interface Product {
  _id?: string
  slug: string
  name: string
  description: string
  price: number
  inStock: boolean
  images: ImageAsset[]
  category: string
  tags?: string[]
  status?: 'active' | 'draft' | 'archived'
  previousSlugs?: string[]
}

export interface Rental {
  _id?: string
  slug: string
  name: string
  description: string
  pricePerDay: number
  available: boolean
  images: ImageAsset[]
  category: string
  tags?: string[]
  status?: 'active' | 'draft' | 'archived'
  previousSlugs?: string[]
}

export interface Service {
  _id?: string
  slug: string
  name: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  duration: string
  price?: number
  maxGroupSize?: number
  images: ImageAsset[]
  highlights?: string[]
  category?: string
  status?: 'active' | 'draft' | 'archived'
  previousSlugs?: string[]
}
```

### 0.3 — Create `lib/models/Product.ts`
Full Mongoose schema matching the revised model above.
Pattern: `mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema)`

### 0.4 — Create `lib/models/Rental.ts`
Same pattern.

### 0.5 — Create `lib/models/Service.ts`
Same pattern. Includes `price`, `maxGroupSize` for Phase 2 Booking readiness.

### 0.6 — Create `scripts/hash-password.ts`
```ts
// Usage: npx tsx scripts/hash-password.ts yourpassword
import bcrypt from "bcryptjs"
const password = process.argv[2]
if (!password) { console.error("Usage: npx tsx scripts/hash-password.ts <password>"); process.exit(1) }
console.log("ADMIN_PASSWORD_HASH=" + await bcrypt.hash(password, 12))
```

### 0.7 — Create `scripts/verify-admin-login.ts`
Run before every production deploy to catch hash/email mismatches before going live:
```ts
// Usage: npx tsx scripts/verify-admin-login.ts yourpassword
import bcrypt from "bcryptjs"
import { config } from "dotenv"
config({ path: ".env.local" })
const match = await bcrypt.compare(process.argv[2], process.env.ADMIN_PASSWORD_HASH!)
console.log(match ? "✓ Credentials valid" : "✗ Hash mismatch — update ADMIN_PASSWORD_HASH")
process.exit(match ? 0 : 1)
```

### 0.8 — Create `scripts/seed.ts`
Idempotent upsert on slug. Converts existing `gdrive()` string URLs to `ImageAsset` objects
with placeholder `width: 800, height: 800` (update after real uploads).

```ts
// For each static data item, map images:
images: item.images.map(url => ({ url, alt: item.name, width: 800, height: 800 }))
```

Run: `npx tsx scripts/seed.ts`
**Run against Atlas before deploying Phase 2.**

### 0.9 — Update `next.config.ts`
```ts
remotePatterns: [
  { protocol: "https", hostname: "lh3.googleusercontent.com" },
  { protocol: "https", hostname: "drive.google.com" },
  { protocol: "https", hostname: "*.public.blob.vercel-storage.com" }, // add
]
```

---

## Phase 1 — Authentication

### 1.1 — Create `lib/auth.ts`
```ts
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { CredentialsSignin } from "next-auth"

class InvalidCredentials extends CredentialsSignin {
  code = "invalid_credentials"
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email:    { label: "Email",    type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {  // runs on Node.js runtime, not Edge
        if (!credentials?.email || !credentials?.password) throw new InvalidCredentials()
        if (credentials.email !== process.env.ADMIN_EMAIL) throw new InvalidCredentials()
        const valid = await bcrypt.compare(
          credentials.password as string,
          process.env.ADMIN_PASSWORD_HASH as string
        )
        if (!valid) throw new InvalidCredentials()
        return { id: "admin", email: credentials.email as string, role: "admin" }
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = (user as { role: string }).role
      return token
    },
    session({ session, token }) {
      if (session.user) (session.user as { role?: string }).role = token.role as string
      return session
    },
  },
})
```

> Note: `authorize()` throws `CredentialsSignin` instead of returning `null` — this
> gives NextAuth v5 a typed error to surface, avoiding opaque "Configuration" errors.
> bcrypt runs here (Node.js runtime), never in Edge middleware.

### 1.2 — Create `app/api/auth/[...nextauth]/route.ts`
```ts
export { GET, POST } from "@/lib/auth"
```

### 1.3 — Create `middleware.ts` (project root)
```ts
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const isAdminPath = req.nextUrl.pathname.startsWith("/admin")
  const isLoginPage = req.nextUrl.pathname === "/admin/login"
  const isAdminApi  = req.nextUrl.pathname.startsWith("/api/admin")

  if ((isAdminPath && !isLoginPage) || isAdminApi) {
    if (!req.auth) {
      if (isAdminApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      return NextResponse.redirect(new URL("/admin/login", req.url))
    }
  }
  return NextResponse.next()
})

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] }
```

### 1.4 — Create `lib/admin-guard.ts`
Belt-and-suspenders check inside every admin API handler.
Accepts optional role for Phase 2 extensibility:
```ts
export async function requireAdmin(role: "read" | "write" = "write"): Promise<NextResponse | null>
// Currently only checks role === "admin" — interface is future-proof
```

### 1.5 — Create `app/admin/login/page.tsx`
Centered card on cream background. Uses `signIn("credentials", { redirect: false })`.
Error message is always "Invalid email or password" — never reveals which field failed.

### 1.6 — Create `app/admin/layout.tsx`
Server component. Calls `auth()`, redirects to `/admin/login` if no session.
No public Navbar/Footer. Renders `AdminSidebar` + `AdminHeader` + `{children}`.

### 1.7 — Create `components/admin/AdminSidebar.tsx`
- Client component, uses `usePathname()` for active state
- Dark sidebar: `bg-[#1e1008]` (darker than bark for visual authority)
- Active link: `bg-white/10 text-white rounded-lg` (filled highlight, not just color change)
- Nav: Dashboard, Products, Rentals, Services, Enquiries

### 1.8 — Create `components/admin/AdminHeader.tsx`
- Server component
- Shows admin email + Sign Out button (Server Action)
- Breadcrumb component slot (used by each page to show "Products / Edit")

### 1.9 — Create `components/admin/Breadcrumb.tsx`
Shared. Props: `items: { label: string, href?: string }[]`.
Renders "Products / Edit Product" style path. Used on every admin content page.

---

## Phase 2 — Public Site: Static Files → MongoDB

Run `npx tsx scripts/seed.ts` against Atlas **before** deploying.

### 2.1 — Create `lib/data-access/products.ts`
```ts
export async function getAllProducts(): Promise<Product[]>
export async function getProductBySlug(slug: string): Promise<Product | null>
export async function getAllProductSlugs(): Promise<string[]>
```
- All functions: `await connectDB()` then Mongoose `.lean()` query
- Map `_id` to string on every returned document
- `getProductBySlug`: also checks `previousSlugs` array for redirect support

### 2.2 — Create `lib/data-access/rentals.ts` + `lib/data-access/services.ts`
Same pattern.

### 2.3 — Update all 6 public pages

**Listing pages** (`app/shop/page.tsx`, `app/rentals/page.tsx`, `app/services/page.tsx`):
```ts
import { getAllProducts } from "@/lib/data-access/products"
export const revalidate = 300  // 5-min ISR

export default async function ShopPage() {
  const products = await getAllProducts()
  // rest unchanged
}
```

**Detail pages** (`app/shop/[slug]/page.tsx` etc.):
```ts
import { getProductBySlug, getAllProductSlugs } from "@/lib/data-access/products"
export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const slugs = await getAllProductSlugs()
    return slugs.map(slug => ({ slug }))
  } catch {
    return []  // Atlas cold-start safety — fall through to dynamic rendering
  }
}
```

### 2.4 — Add slug redirect middleware
In `middleware.ts`, add a check: if a request hits a product/rental/service slug that
doesn't exist but matches a `previousSlugs` entry, return a 301 to the current slug.

---

## Phase 3 — Admin API Routes

All under `app/api/admin/`. Every handler: `requireAdmin()` → `connectDB()` → Zod validate → DB op → `revalidatePath()` → return JSON.

### 3.1 — Create `lib/admin-schemas.ts`

> Consider splitting into `lib/schemas/` per resource as it grows.

```ts
// Shared image asset schema
const imageAssetSchema = z.object({
  url: z.string().url(),
  alt: z.string().default(""),
  width: z.coerce.number().default(800),
  height: z.coerce.number().default(800),
})

export const productSchema = z.object({
  slug:     z.string().min(1).regex(/^[a-z0-9-]+$/),
  name:     z.string().min(1),
  description: z.string().min(1),
  price:    z.coerce.number().min(0),
  inStock:  z.boolean().default(true),
  images:   z.array(imageAssetSchema).default([]),
  category: z.string().min(1),
  tags:     z.array(z.string()).default([]),
  status:   z.enum(['active','draft','archived']).default('active'),
})

export const rentalSchema = z.object({ /* same shape, pricePerDay not price, available not inStock */ })

export const serviceSchema = z.object({
  // ... all fields including price and maxGroupSize
  price:        z.coerce.number().min(0).optional(),
  maxGroupSize: z.coerce.number().int().positive().optional(),
})

export const enquiryStatusSchema = z.object({
  status: z.enum(["new", "contacted", "resolved"]),
})
```

### 3.2 — Create revalidation helper `lib/revalidate-item.ts`
```ts
import { revalidatePath } from "next/cache"

export function revalidateItem(
  type: "product" | "rental" | "service",
  slug: string,
  oldSlug?: string
) {
  const base = type === "product" ? "/shop" : type === "rental" ? "/rentals" : "/services"
  revalidatePath(base)
  revalidatePath(`${base}/${slug}`)
  if (oldSlug && oldSlug !== slug) revalidatePath(`${base}/${oldSlug}`)
}
```

### 3.3 — Image Upload: `app/api/admin/upload/route.ts`
```ts
// POST — Vercel Blob upload
// Validates: MIME in [jpeg, png, webp, avif], size ≤ 5MB
// Returns: { url, width, height } — width/height extracted from file metadata if possible
// BLOB_READ_WRITE_TOKEN is server-side only, never exposed to client
```

### 3.4 — Products CRUD
`app/api/admin/products/route.ts` — GET (list) + POST (create)
`app/api/admin/products/[id]/route.ts` — GET + PATCH + DELETE

PATCH: strip `slug` from update payload if it differs (slug is immutable post-creation via API).
Store old slug in `previousSlugs` array if a slug change is explicitly allowed.
Call `revalidateItem("product", newSlug, oldSlug)` on every mutation.

### 3.5 — Rentals CRUD
Same structure. `app/api/admin/rentals/` routes.

### 3.6 — Services CRUD
Same structure. `app/api/admin/services/` routes.

### 3.7 — Enquiries API
`app/api/admin/enquiries/route.ts` — GET with `?status=`, `?type=`, `?page=`, `?limit=`
`app/api/admin/enquiries/[id]/route.ts` — PATCH (status only)

**Admin enquiry pages: `export const dynamic = 'force-dynamic'`** — must never serve
cached data. Enquiry list and counts must always be fresh.

### 3.8 — Orphaned Blob Cleanup (design now, defer to Phase 5)
Design a `scripts/cleanup-blobs.ts` that:
1. Lists all blobs in the Vercel Blob store
2. Queries all `images[].url` across products/rentals/services
3. Deletes blobs not referenced by any document

Register as a Vercel Cron job (`app/api/cron/cleanup-blobs/route.ts`) triggered monthly.

---

## Phase 4 — Admin Dashboard UI

### Admin Layout Shell
- Left sidebar `w-56 bg-[#1e1008]`
- Top header `h-14 bg-white border-b`
- Breadcrumb below header per page
- Main content with `p-6` padding

### 4.1 — Dashboard: `app/admin/page.tsx`
```ts
export const dynamic = "force-dynamic"
```
4 stat cards: Products, Rentals, Services, New Enquiries — all counts from parallel DB queries.
Each card is a link to the respective section.

### 4.2 — Shared Admin UI Components (use shadcn/ui where available)

| Component | Source | Notes |
|---|---|---|
| `Dialog` | shadcn/ui | Replaces custom `ConfirmDialog` |
| `Table` | shadcn/ui | Replaces custom `ContentTable` |
| `Tabs` | shadcn/ui | Enquiry status tabs |
| `Badge` | Reuse `components/shared/Badge.tsx` | Add `new`/`contacted`/`resolved` variants |
| `Sheet` | shadcn/ui | Enquiry detail slide-over panel |
| `Toast` / `Sonner` | shadcn/ui | Replaces custom `AdminToast` — place **bottom-left** |
| `Select` | shadcn/ui | Category dropdowns, status selects |
| `ImageUploader` | Custom | Only truly custom component — no shadcn equivalent |
| `Breadcrumb` | Custom (simple) | `components/admin/Breadcrumb.tsx` |
| `StatusBadge` | Reuse `Badge.tsx` | No new component needed |

### 4.3 — Unified `ItemForm` (not 3 separate forms)
```tsx
// components/admin/ItemForm.tsx
type ItemFormVariant = "product" | "rental" | "service"

interface ItemFormProps {
  variant: ItemFormVariant
  defaultValues?: Partial<Product | Rental | Service>
  onSubmit: (data: FormData) => Promise<void>
}
```
Shared fields: name, slug (readonly after creation — locked at API level too), description,
category (filtered by variant), tags, images (`ImageUploader`), status toggle.

Variant-specific fields rendered conditionally:
- `product`: price (INR), inStock toggle
- `rental`: pricePerDay (INR), available toggle
- `service`: difficulty select, duration, price (INR), maxGroupSize, highlights (dynamic list)

Slug auto-generation: `slugify(name)` on name blur, only if slug is currently empty.
Client-side Zod validation before submit. Per-field error display.

### 4.4 — Products List: `app/admin/products/page.tsx`
Server component. Columns: Thumbnail (48×48), Name, Category, Price, Status badge, Actions.
"Add Product" → `/admin/products/new`.

### 4.5 — Product Create/Edit
`/admin/products/new` → `<ItemForm variant="product" />`
`/admin/products/[id]` → `<ItemForm variant="product" defaultValues={product} />`

### 4.6 — Rentals + Services
Same structure as products. `/admin/rentals/` and `/admin/services/`.

### 4.7 — Enquiries: `app/admin/enquiries/page.tsx`
```ts
export const dynamic = "force-dynamic"
```

- Status tabs using shadcn/ui `Tabs`: **All | New (4) | Contacted | Resolved** — counts in tab labels
- Table columns: Date, Name, Email, Type, Item, Status badge, View
- Clicking "View" opens shadcn/ui `Sheet` (slide-over from right) with full enquiry detail
- Sheet contains: all enquiry fields + status `Select` dropdown
- Status change: optimistic UI update → `PATCH /api/admin/enquiries/:id` in background → revert + toast on error
- No separate detail route needed (Sheet handles it) — but `/admin/enquiries/[id]` can exist for deep-linking

### 4.8 — ImageUploader: `components/admin/ImageUploader.tsx`
Controlled component: `value: ImageAsset[], onChange: (assets: ImageAsset[]) => void`

Features:
1. File input + drag-and-drop area
2. Client validation: MIME + 5MB
3. `POST /api/admin/upload` per file, spinner per file in progress
4. On success: append `{ url, alt: filename, width, height }` to value
5. Thumbnail grid with alt text input per image, remove (×) button
6. **Drag-to-reorder with `dnd-kit`** — first image = card thumbnail, labeled "Thumbnail"
7. Accessible fallback: up/down buttons visible on keyboard focus

---

## Phase 5 — Cleanup & Production Hardening

### 5.1 — Delete static data files
Only after confirming:
- Seed ran and all items are visible in MongoDB Atlas
- `/shop`, `/rentals`, `/services` load from DB in production
- Admin CRUD works end-to-end

Files to delete:
```
lib/data/products.ts
lib/data/rentals.ts
lib/data/services.ts
```

### 5.2 — Register Vercel Cron for blob cleanup
`app/api/cron/cleanup-blobs/route.ts` — monthly, protected by `CRON_SECRET` header.

### 5.3 — Update `CLAUDE.md`
Remove static file references. Update architecture section.

### 5.4 — Production Deploy Checklist
```
[ ] AUTH_SECRET in Vercel env vars
[ ] ADMIN_EMAIL in Vercel env vars
[ ] ADMIN_PASSWORD_HASH in Vercel env vars
[ ] Run: npx tsx scripts/verify-admin-login.ts <password>  ← before every deploy
[ ] BLOB_READ_WRITE_TOKEN in Vercel env vars
[ ] MONGODB_URI points to Atlas production
[ ] Run: npx tsx scripts/seed.ts against production Atlas
[ ] *.public.blob.vercel-storage.com in next.config.ts
[ ] shadcn/ui Dialog spike passed with Tailwind v4
[ ] Deploy to Vercel
[ ] Verify /shop loads from DB
[ ] Verify /admin → /admin/login redirect (unauthenticated)
[ ] Verify login works
[ ] Verify product create reflects on /shop
[ ] Verify enquiry submit works (public form)
[ ] Verify enquiry status update works from admin
[ ] Verify old slug 301 redirects if slug changed
```

---

## Complete File Manifest

### New Files
```
middleware.ts
scripts/hash-password.ts
scripts/verify-admin-login.ts
scripts/seed.ts
lib/auth.ts
lib/admin-guard.ts
lib/admin-schemas.ts
lib/revalidate-item.ts
lib/constants/categories.ts
lib/models/Product.ts
lib/models/Rental.ts
lib/models/Service.ts
lib/data-access/products.ts
lib/data-access/rentals.ts
lib/data-access/services.ts
app/api/auth/[...nextauth]/route.ts
app/api/admin/upload/route.ts
app/api/admin/products/route.ts
app/api/admin/products/[id]/route.ts
app/api/admin/rentals/route.ts
app/api/admin/rentals/[id]/route.ts
app/api/admin/services/route.ts
app/api/admin/services/[id]/route.ts
app/api/admin/enquiries/route.ts
app/api/admin/enquiries/[id]/route.ts
app/api/cron/cleanup-blobs/route.ts
app/admin/layout.tsx
app/admin/page.tsx
app/admin/login/page.tsx
app/admin/products/page.tsx
app/admin/products/new/page.tsx
app/admin/products/[id]/page.tsx
app/admin/rentals/page.tsx
app/admin/rentals/new/page.tsx
app/admin/rentals/[id]/page.tsx
app/admin/services/page.tsx
app/admin/services/new/page.tsx
app/admin/services/[id]/page.tsx
app/admin/enquiries/page.tsx
components/admin/AdminSidebar.tsx
components/admin/AdminHeader.tsx
components/admin/Breadcrumb.tsx
components/admin/ImageUploader.tsx
components/admin/ItemForm.tsx
```

### Modified Files
```
types/index.ts              — ImageAsset interface, _id + status + previousSlugs on all types
next.config.ts              — add Vercel Blob remotePattern
package.json                — new dependencies
app/shop/page.tsx           — data-access, async, revalidate
app/shop/[slug]/page.tsx    — data-access, dynamicParams, try/catch in generateStaticParams
app/rentals/page.tsx        — same
app/rentals/[slug]/page.tsx — same
app/services/page.tsx       — same
app/services/[slug]/page.tsx — same
middleware.ts               — add previousSlugs redirect logic (Phase 2)
CLAUDE.md                   — updated architecture docs (Phase 5)
```

### Deleted (Phase 5 only)
```
lib/data/products.ts
lib/data/rentals.ts
lib/data/services.ts
```
