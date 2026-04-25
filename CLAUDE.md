# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**CampKada** is an outdoor lifestyle e-commerce website with three service lines: gear sales (Shop), gear rentals (Rentals), and guided experiences (Services). Phase 1 is browse + enquiry forms with manual follow-up — no cart or payment.

**Phased roadmap:**
- **Phase 1 (current):** Browse + enquiry forms, manual follow-up, MongoDB for enquiry storage
- **Phase 2:** Cart + order placement, offline processing
- **Phase 3:** Payment gateway (Stripe/Razorpay) + full automation

## Tech Stack

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS v4, Inter font
- **Backend:** Next.js API routes + MongoDB (Mongoose) + Zod validation
- **Deployment:** Vercel + MongoDB Atlas

## Commands

```bash
npm run dev          # Development server
npm run build        # Production build
npm start            # Start production server
npm run lint         # ESLint
```

## Environment Variables

Copy `.env.local.example` to `.env.local`:

```
MONGODB_URI=           # MongoDB Atlas connection string
NOTIFICATION_EMAIL=    # Email for enquiry notifications
SLACK_WEBHOOK_URL=     # Optional Slack webhook (used for enquiry notifications)
```

## Architecture

### Key Patterns

**MongoDB singleton** (`lib/mongodb.ts`): Uses `global._mongooseConnection` cache in dev (preserves connection across HMR), module-level promise in prod. Exported as `connectDB()` — every API route calls this.

**Single enquiry endpoint** (`app/api/enquiry/route.ts`): All form submissions from all sections converge here. Zod validates via a discriminated union on `type` — `details` keys are whitelisted per type to prevent arbitrary payloads. Includes honeypot (`website` field). Returns 201 `{ success: true, id }` or 400 with Zod error details. Sends Slack notification if `SLACK_WEBHOOK_URL` is set.

**`EnquiryFormBase` component** (`components/shared/EnquiryFormBase.tsx`): Client component used across all 4 enquiry form variants. Props: `type` ("shop"|"rental"|"service"|"general"), `item` (optional), `compact` (optional). Renders type-specific fields internally based on `type`:
- `shop`: name, email, phone, message
- `rental`: name, email, phone, rental_start, rental_end, group_size, message
- `service`: name, email, phone, preferred_date, group_size, experience_level, message
- `general`: name, email, phone, message

**`ItemCard` component** (`components/shared/ItemCard.tsx`): Single card for all sections — no separate ProductCard/RentalCard/ServiceCard. Uses a discriminated union on `variant: "shop" | "rental" | "service"` to show correct metadata:
- `"shop"`: price, stock badge
- `"rental"`: price-per-day, availability badge
- `"service"`: difficulty badge, duration badge

### Utilities (`lib/utils.ts`)

- `cn(...inputs)` — `clsx` + `tailwind-merge` for safe class merging; use this everywhere instead of manual string concatenation
- `formatPrice(amount)` — formats as Indian Rupees (INR) with `en-IN` locale, no decimals

### Static Data

`lib/data/products.ts` (11 items), `rentals.ts` (7 items), `services.ts` (6 items) — each has a `getXBySlug(slug)` helper. Detail pages use `generateStaticParams()` for static generation. Images are Google Drive file IDs converted via a local `gdrive(id)` helper to direct URLs; `next.config.ts` whitelists `lh3.googleusercontent.com` and `drive.google.com` for `next/image`.

### Tailwind Color Tokens

Defined in `app/globals.css` via Tailwind v4's `@theme` block — use these throughout, never raw hex:
- `forest` — #2D5016, `forest-light` — #3d6b1f
- `bark` — #6B3D1E, `bark-light` — #8a5028
- `sand` — #D4B896, `sand-light` — #e8d8c4
- `cream` — #F5F0E8

### Enquiry Schema (`lib/models/Enquiry.ts`)

```ts
{ name, email, phone, type: "shop"|"rental"|"service"|"general",
  item, details: Mixed, message, status: "new"|"contacted"|"resolved",
  createdAt, updatedAt }
```
Indexed on `email`, `createdAt: -1`, and `status` (sparse).

## Critical Files

| File | Why |
|---|---|
| `app/api/enquiry/route.ts` | All form submissions converge here — must be correct before UI testing |
| `lib/models/Enquiry.ts` | Status index must exist before first write |
| `lib/mongodb.ts` | Every API route depends on this |
| `components/shared/EnquiryFormBase.tsx` | Shared base for all 4 form variants |
| `app/globals.css` | Brand color tokens (Tailwind v4 `@theme`) cascade across every component |

## Phase 2 Compatibility (keep in mind when writing Phase 1 code)

- `EnquiryFormBase` will get an "Add to Cart" sibling button via a new prop — design for extensibility
- `ItemCard` will accept a `showAddToCart` prop — no structural change needed now
- New models (`Product`, `Order`, `Booking`) and pages (`app/cart/`, `app/checkout/`) will be added
- The `Enquiry` collection and `/api/enquiry` route remain intact in Phase 2+
