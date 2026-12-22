# RYLFroid (DzairFroid)

Bilingual (Arabic RTL / French) e-commerce storefront for refrigeration and air-conditioning spare parts in Algeria, built with **React 19, TypeScript, Vite, Tailwind CSS v4, Supabase, and Cloudinary** — with a product catalogue, cart and checkout across Algeria's wilayas, customer accounts, and a Supabase-backed admin dashboard with sales analytics.

> The repository is named `DzairFroid`; the application was renamed to **RYLFroid** during development and uses that name in its interface, package metadata, and documentation. The original README describes the project as a complete clone of [dzfroid.com](https://dzfroid.com).

## Overview

RYLFroid is a single-page client-side application. Product data, orders, user profiles, and contact messages live in Supabase (PostgreSQL with Row Level Security and Supabase Auth), while product and category images are uploaded from the admin panel to Cloudinary using an unsigned upload preset. The interface is available in Arabic (right-to-left, the default/fallback language) and French (left-to-right), using `react-i18next` with JSON translation files served from `public/locales/`.

## Features

### Storefront

| Route | Description |
| --- | --- |
| `/` | Home page with a three-slide auto-rotating hero, trust-badges strip, categories (up to 12), featured products (up to 8), new arrivals (up to 8), and a promotional banner |
| `/shop` | Catalogue with URL-driven filters (category, search, featured, new, on sale), sorting (newest, price ascending/descending, name), active filter count, and quick view |
| `/product/:id` | Product detail with image gallery, discount percentage from `original_price`, stock availability, quantity selector bounded by stock, add to cart, and related products from the same category |
| `/cart` | Cart management and checkout: requires sign-in, prefills customer name/phone/address/wilaya from the profile, lets the customer pick one of Algeria's 58 wilayas, validates current stock, and creates an `orders` row (`status: pending`) with its `order_items` |
| `/about` | Company presentation with stats and values |
| `/contact` | Contact form (name, email, optional phone, message) saved to the `contacts` table with status `unread`, plus contact details from `src/lib/constants.ts` |

### Accounts and orders

- Supabase Auth: sign-up (with full name and phone), sign-in, sign-out, forgot password, and password reset. The reset redirect uses `VITE_SITE_URL`.
- Profile page: edit full name, phone, address, and wilaya (stored in `profiles`), with the profile created/updated on sign-up.
- Orders page (`/orders`, protected): lists the signed-in user's orders with their `order_items`, shows localized status labels, and allows cancelling an order (sets its status to `cancelled`).
- The shopping cart is managed by a persisted Zustand store (`useCartStore`) stored in `localStorage` under `rylfroid_cart`; it is cleared on sign-out.

### Admin panel (`/admin`, admin role required)

Access is guarded in the client by `isAdmin`, derived from `profiles.role === 'admin'`; non-admins are redirected. Enforce the same rule with RLS policies in Supabase.

| Route | Capabilities |
| --- | --- |
| `/admin` | Dashboard cards: product, order, user, and unread-message counts plus total revenue (excluding cancelled orders), and recent orders |
| `/admin/analytics` | Sales analytics with Recharts: revenue and orders over time, average order value, cancellation rate, new vs. returning customers, top products, revenue by category, sales by brand, and order/revenue breakdown by wilaya |
| `/admin/products` | Product CRUD with search, pricing (`price`, `original_price`, `is_on_sale`), stock, brand, SKU, tags, `featured` / `is_new` flags, category selection, and multiple image uploads to Cloudinary |
| `/admin/orders` | Order list and detail view; status updates across `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled` with automatic stock adjustment (stock is consumed by `confirmed`/`processing`/`shipped`/`delivered` and restored when moving back to a non-consuming status) |
| `/admin/categories` | Category CRUD with localized names/descriptions and image upload |
| `/admin/users` | User/profiles list with role toggle between `admin` and `customer` |
| `/admin/contacts` | Contact messages list and detail, statuses `unread` / `read` / `replied`, and delete |

### Internationalization and UI

- Arabic and French translations in `public/locales/ar/translation.json` and `public/locales/fr/translation.json`, loaded through `i18next-http-backend`.
- Language detection order: `localStorage` (key `rylfroid_language`) then browser language; fallback `ar`. The layout direction switches between RTL and LTR.
- Responsive mobile-first layout (2-column product grid on mobile, 4 on desktop), toasts via `react-hot-toast`, and Cairo font for Arabic.

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, TypeScript ~5.9, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), Lucide React and Heroicons, React Hot Toast |
| Routing | React Router 7 |
| State | Zustand 5 (auth and cart stores with `persist`) |
| Backend | Supabase (`@supabase/supabase-js` 2.x): Auth, PostgreSQL, Row Level Security |
| Media | Cloudinary unsigned uploads (`src/lib/cloudinary.ts`) |
| Charts | Recharts 3 |
| i18n | i18next 25, react-i18next 16, `i18next-http-backend`, `i18next-browser-languagedetector` |
| Tooling | ESLint 9, TypeScript ESLint, PostCSS/Autoprefixer, PM2 config for self-hosting |

## Project structure

```text
DzairFroid/
|-- src/
|   |-- main.tsx / App.tsx          # entry point, routes, route guards (ProtectedRoute, AdminRoute)
|   |-- index.css / App.css
|   |-- components/
|   |   |-- layout/                 # Navbar, Footer
|   |   |-- shop/                   # ProductCard, ProductQuickView
|   |   `-- ui/                     # Button, Input, Badge, Modal, ConfirmDialog, LanguageSwitcher
|   |-- context/                    # AuthContext, CartContext, LanguageContext
|   |-- lib/
|   |   |-- supabase.ts             # Supabase client and database types
|   |   |-- cloudinary.ts           # Cloudinary upload + optimized URL helpers
|   |   |-- i18n.ts                 # i18next configuration
|   |   `-- constants.ts            # contact info and other constants
|   |-- pages/
|   |   |-- HomePage.tsx, ShopPage.tsx, ProductPage.tsx, CartPage.tsx,
|   |   |   AboutPage.tsx, ContactPage.tsx, ProfilePage.tsx, OrdersPage.tsx
|   |   |-- auth/                   # Login, Register, ForgotPassword, ResetPassword
|   |   `-- admin/                  # AdminLayout, AdminDashboard, AdminAnalytics, AdminProducts,
|   |                               # AdminOrders, AdminCategories, AdminUsers, AdminContacts
|   |-- store/                      # useAuthStore, useCartStore, useLanguageStore
|   |-- types/index.ts              # TypeScript types and Algeria's 58 wilayas data
|   `-- assets/                     # hero and placeholder assets
|-- public/
|   |-- locales/{ar,fr}/translation.json
|   |-- favicon.svg, icons.svg
|   `-- _redirects                  # SPA fallback for static hosting
|-- .env.example                    # VITE_SITE_URL example
|-- setup_db.mjs                    # Supabase connectivity check
|-- ecosystem.config.cjs            # PM2 config running `vite preview` on port 3000
|-- db_schema.md                    # table/column reference exported from the database
|-- project_description.md, admin_new_features.md, AUDIT_REPORT.md
|-- vite.config.ts / tsconfig*.json / eslint.config.js
`-- package.json
```

## Getting started

### Prerequisites

- Node.js `^20.19.0 || >=22.12.0` (required by Vite 8) and npm
- A Supabase project with the application tables (see below)
- A Cloudinary account with an **unsigned** upload preset for product/category images

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase

The Supabase URL and anon key are currently **hardcoded** in `src/lib/supabase.ts` and `setup_db.mjs`, so the app points at the project it was developed against. Replace both values with your own project's URL and anon key before running or deploying it.

The application uses these tables: `profiles`, `categories`, `products`, `orders`, `order_items`, and `contacts` (see `db_schema.md` for the columns used). The `supabase_schema.sql` file referenced by the previous README and by `setup_db.mjs` is **not present in the current tree** (it was removed in an earlier commit), so you must create these tables and their Row Level Security policies in your own Supabase project — for example from the column reference in `db_schema.md` or from git history — before the catalogue and admin pages will work.

Recommended Supabase configuration:

- Enable Email/Password authentication. New users receive a `profiles` row with role `customer` (the sign-up flow upserts the profile).
- Add your local and deployed URLs to **Authentication → URL Configuration → Redirect URLs** so password-reset links work. `VITE_SITE_URL` is used for the reset redirect.
- The first administrator must be promoted in Supabase: sign up normally, then set `role = 'admin'` on that user's row in `profiles` (Table Editor or SQL). Further admins can be promoted/demoted from `/admin/users`.
- Write RLS policies that allow public read access to the catalogue (`categories`, `products`) and restrict inserts/updates/deletes on `products`, `categories`, `orders`, `order_items`, `profiles`, and `contacts` appropriately for customers and admins. Remember the client-side admin guard is not a security boundary on its own.

`setup_db.mjs` only checks connectivity by querying `categories`; it does not create tables:

```bash
node setup_db.mjs
```

### 3. Configure environment variables

Create a `.env` file in the repository root:

```env
VITE_SITE_URL=http://localhost:5173
VITE_CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-unsigned-upload-preset
```

- `VITE_SITE_URL` — base URL used for password-reset redirect links (`.env.example` shows the deployed Netlify URL).
- `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` — required for image uploads from the admin panel (`src/lib/cloudinary.ts` reads them from `import.meta.env`, with no fallback). Uploads go to the `dzairfroid/<folder>` folder.

Run the SQL setup for your tables before `node setup_db.mjs` (see note above).

### 4. Run locally

```bash
npm run dev        # Vite dev server on http://localhost:5173 (host 0.0.0.0)
npm run build      # type-check with `tsc -b`, then build to dist/
npm run preview    # preview the production build on port 3000
npm run lint       # ESLint
```

For a self-hosted deployment, `ecosystem.config.cjs` runs `vite preview --port 3000 --host 0.0.0.0` under PM2. `public/_redirects` provides the SPA fallback rule for static hosts such as Netlify.

## Configuration and security notes

- **Client credentials:** the Supabase URL and anon key are committed in source. The anon key is a public client credential and is safe to ship only when RLS policies are correctly configured — replace the hardcoded values with your own project's and review your policies before any public deployment.
- **Cloudinary:** uploads use an unsigned preset directly from the browser. Configure the preset's folder/size restrictions in Cloudinary and never use a signed upload secret in client code.
- **No service-role key** should ever be added to this repository or to frontend environment variables.
- **Third-party origin:** this repository is a reimplementation/clone based on dzfroid.com; the original brand, design, product data, and images belong to their respective owners.

## Further documentation

- [`project_description.md`](project_description.md) — detailed feature, tech, and structure description
- [`db_schema.md`](db_schema.md) — exported table/column reference
- [`admin_new_features.md`](admin_new_features.md) — rationale and metrics for the analytics and wilaya reporting features
- [`AUDIT_REPORT.md`](AUDIT_REPORT.md) and `DzairFroidTest1 Application Audit Report` — earlier audit notes

## License

No `LICENSE` file is included in this repository. Because the project is based on a third-party site (dzfroid.com), no license is granted for the original design, branding, product data, or images; contact the original rights holders before reusing or commercially deploying those elements.
