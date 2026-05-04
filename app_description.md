# DzairFroid — Full Application Description

## 🏷️ Overview

**DzairFroid** (جزائر فرويد) is a **bilingual (Arabic/French) e-commerce web application** specialized in selling **HVAC spare parts** (refrigeration, air conditioning, washing machines, water heaters, and professional tools) targeting the **Algerian market**. It supports all **58 Algerian wilayas** for delivery, with **cash-on-delivery** as the payment method.

---

## 🛠️ Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.x | UI framework |
| **TypeScript** | ~5.9 | Type-safe JavaScript |
| **Vite** | 8.x | Build tool & dev server |
| **Tailwind CSS** | 4.x (v4 via `@tailwindcss/vite`) | Utility-first CSS |
| **React Router DOM** | 7.x | Client-side routing |
| **i18next** + `react-i18next` | Latest | Internationalization (AR/FR) |
| **Lucide React** | 1.7 | Icon library |
| **Heroicons React** | 2.2 | Additional icons |
| **React Hot Toast** | 2.6 | Toast notifications |

### Backend / BaaS
| Technology | Purpose |
|---|---|
| **Supabase** | Authentication, PostgreSQL database, Row Level Security (RLS), real-time, storage |
| **Cloudinary** | Image hosting, upload, and on-the-fly optimization (resize, format, quality) |

### Deployment
| Tool | Purpose |
|---|---|
| **PM2** (`ecosystem.config.cjs`) | Process manager for production (`vite preview` on port 3000) |
| **Google Fonts (Cairo)** | Arabic-optimized typography |

---

## 🏗️ Architecture

### Project Structure

```
src/
├── App.tsx                    # Root component, routing, providers
├── main.tsx                   # Entry point
├── index.css                  # Global styles
├── App.css                    # App-level styles
├── context/
│   ├── AuthContext.tsx         # Authentication state (Supabase Auth)
│   ├── CartContext.tsx         # Shopping cart (localStorage-persisted)
│   └── LanguageContext.tsx     # Language/direction (AR ↔ FR)
├── lib/
│   ├── supabase.ts            # Supabase client + typed Database schema
│   ├── cloudinary.ts          # Cloudinary upload & image optimization helpers
│   ├── constants.ts           # Centralized contact info (phone, email, social)
│   └── i18n.ts                # i18next configuration (HTTP backend, language detection)
├── types/
│   └── index.ts               # TypeScript interfaces (Profile, Product, Category, Order, etc.)
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx          # Top navigation bar with search, cart, language switcher
│   │   └── Footer.tsx          # Site footer with links, contact, social
│   ├── shop/
│   │   ├── ProductCard.tsx     # Product card with image, price, badges, quick-view
│   │   └── ProductQuickView.tsx # Modal quick view for products
│   └── ui/
│       ├── Badge.tsx           # Reusable badge component
│       ├── Button.tsx          # Reusable button with loading state
│       ├── ConfirmDialog.tsx   # Confirmation dialog modal
│       ├── DatabaseSetupBanner.tsx # Banner for DB setup instructions
│       ├── Input.tsx           # Input, Select, Textarea form components
│       ├── LanguageSwitcher.tsx # AR ↔ FR language toggle
│       └── Modal.tsx           # Reusable modal component
├── pages/
│   ├── HomePage.tsx            # Landing page
│   ├── ShopPage.tsx            # Product catalog with filters
│   ├── ProductPage.tsx         # Single product detail page
│   ├── CartPage.tsx            # Shopping cart + checkout
│   ├── AboutPage.tsx           # About the company
│   ├── ContactPage.tsx         # Contact form
│   ├── ProfilePage.tsx         # User profile (protected)
│   ├── OrdersPage.tsx          # User's order history (protected)
│   ├── SetupPage.tsx           # Database setup instructions
│   ├── auth/
│   │   ├── LoginPage.tsx       # Sign in
│   │   ├── RegisterPage.tsx    # Sign up
│   │   └── ForgotPasswordPage.tsx # Password reset
│   └── admin/
│       ├── AdminLayout.tsx     # Admin sidebar layout with navigation
│       ├── AdminDashboard.tsx  # Stats overview (products, orders, users, revenue)
│       ├── AdminProducts.tsx   # Product CRUD management
│       ├── AdminCategories.tsx # Category CRUD management
│       ├── AdminOrders.tsx     # Order management & status updates
│       ├── AdminUsers.tsx      # User management & role assignment
│       └── AdminContacts.tsx   # Contact message management
└── public/
    ├── locales/
    │   ├── ar/translation.json # Arabic translations
    │   └── fr/translation.json # French translations
    ├── favicon.svg
    └── icons.svg
```

### Context Providers (State Management)

| Provider | Responsibilities |
|---|---|
| **LanguageProvider** | Manages `ar`/`fr` language, RTL/LTR direction, persists to `localStorage` |
| **AuthProvider** | Supabase auth session, user profile fetching (with retry), sign in/up/out, password reset, profile update, admin role detection |
| **CartProvider** | Cart items array, add/remove/update quantity, total/count calculation, persists to `localStorage` (`dzairfroid_cart`), clears on logout |

---

## 📄 Pages & Routes

### Public Pages

| Route | Page | Description |
|---|---|---|
| `/` | **HomePage** | Hero slider (3 auto-rotating slides), trust badges (delivery, quality, payment, customer satisfaction), category grid, featured products, new products, promo banner |
| `/shop` | **ShopPage** | Full product catalog with sorting (newest, price asc/desc, name), category sidebar filter, special filters (featured/new/sale), mobile bottom-sheet filter, search via URL params, product quick-view modal |
| `/product/:id` | **ProductPage** | Product detail with image gallery, price/original price, stock status, brand, category, description, add-to-cart, related products |
| `/cart` | **CartPage** | Cart item list with quantity controls, order summary, checkout modal (name, phone, address, wilaya selection, notes), stock validation before order |
| `/about` | **AboutPage** | Company information |
| `/contact` | **ContactPage** | Contact form (name, email, phone, message) saved to Supabase `contacts` table |
| `/setup` | **SetupPage** | Database setup instructions (SQL schema) |
| `*` | **404 Page** | Custom bilingual not-found page with emoji and return-home link |

### Auth Pages (No layout wrapper)

| Route | Page | Description |
|---|---|---|
| `/login` | **LoginPage** | Email/password sign-in, redirect to cart if came from checkout |
| `/register` | **RegisterPage** | Sign-up with full name, phone, email, password; auto-creates profile |
| `/forgot-password` | **ForgotPasswordPage** | Password reset via email |

### Protected Pages (Requires authentication)

| Route | Page | Description |
|---|---|---|
| `/profile` | **ProfilePage** | View/edit user profile (name, phone, address, wilaya) |
| `/orders` | **OrdersPage** | View order history with status, items, cancellation for pending orders |

### Admin Pages (Requires `admin` role)

| Route | Page | Description |
|---|---|---|
| `/admin` | **AdminDashboard** | KPI cards (products count, orders count, users count, unread messages, total revenue in DZD), recent orders table |
| `/admin/products` | **AdminProducts** | CRUD for products — create/edit with name (AR+FR), description (AR+FR), price, original price, category, stock, SKU, brand, tags, image upload to Cloudinary with drag-and-drop reordering, featured/new/sale toggles |
| `/admin/categories` | **AdminCategories** | CRUD for categories with name (AR+FR), slug, description (AR+FR), image URL |
| `/admin/orders` | **AdminOrders** | View all orders, update status (pending → confirmed → processing → shipped → delivered / cancelled), view order items |
| `/admin/users` | **AdminUsers** | View all registered users, update roles (customer ↔ admin) |
| `/admin/contacts` | **AdminContacts** | View contact form submissions, mark as read/replied, delete |

---

## ⚙️ Key Functionalities

### 1. Bilingual Internationalization (i18n)
- **Arabic (default, RTL)** and **French (LTR)** fully supported
- Translations loaded via HTTP backend from `/locales/{lng}/translation.json`
- Language detection: `localStorage` → browser language
- Dynamic `dir` attribute on root layout
- All UI text, labels, dates, and currency formatting are locale-aware

### 2. Authentication & Authorization
- **Supabase Auth** with email/password
- Auto-profile creation via PostgreSQL trigger on `auth.users` insert
- Manual profile upsert as fallback after sign-up
- **Role-based access**: `customer` (default) and `admin`
- `ProtectedRoute` — requires any authenticated user
- `AdminRoute` — requires user with `role = 'admin'`
- Admin check via `is_admin()` SQL function (SECURITY DEFINER, avoids RLS recursion)

### 3. Product Management
- Products with multi-language names/descriptions (AR + FR)
- Multiple images via Cloudinary (array of URLs)
- Badges: `featured`, `is_new`, `is_on_sale`
- Price + original price (for showing discounts)
- Stock tracking, SKU, brand, tags
- Category association

### 4. Shopping Cart
- Fully client-side with `localStorage` persistence
- Add, remove, update quantity
- Real-time total and item count calculation
- Cart cleared on logout

### 5. Checkout & Orders
- **Cash on delivery** only
- Order requires: name, phone, address, wilaya (from all 58 Algerian wilayas)
- **Requires authentication** — redirects to login if unauthenticated, then back to cart
- Stock validation before placing order
- Order status lifecycle: `pending` → `confirmed` → `processing` → `shipped` → `delivered` (or `cancelled`)
- User can cancel pending orders
- Admin can update order status

### 6. Image Handling
- Upload to **Cloudinary** with unsigned upload preset (`dzairfroid_products`)
- On-the-fly image optimization: resize, quality auto, format auto
- Fallback avatars via `ui-avatars.com`
- Error handling for broken image links

### 7. Contact System
- Public contact form (no auth required)
- Messages stored in `contacts` table with `unread`/`read`/`replied` status
- Admin can manage and respond to messages

### 8. Responsive Design
- Mobile-first with Tailwind CSS responsive breakpoints
- Mobile bottom-sheet filter panel on shop page
- Sticky navbar and cart summary
- Skeleton loading states throughout
- Micro-animations (`animate-popup`, `animate-slide-up`, `active:scale-95`)

---

## 🗄️ Database Schema (Supabase / PostgreSQL)

### Tables

| Table | Description | RLS |
|---|---|---|
| `profiles` | User profiles (linked to `auth.users`) — email, name, phone, address, wilaya, role | Select/update own; admin all |
| `categories` | Product categories — name (AR/FR), slug, description, image | Public read; admin write |
| `products` | Product catalog — name (AR/FR), description (AR/FR), price, images[], stock, flags | Public read; admin write |
| `orders` | Customer orders — customer info, total, status, notes | Insert by anyone; select own; admin all |
| `order_items` | Line items per order — product ref, quantity, price snapshot | Insert by anyone; select via order ownership; admin all |
| `contacts` | Contact form submissions — name, email, phone, message, status | Insert by anyone; admin all |

### Key Database Features
- **UUID primary keys** (`uuid_generate_v4()`)
- **Row Level Security (RLS)** on all tables
- **`is_admin()` SECURITY DEFINER function** to avoid RLS recursion
- **Auto-profile trigger**: `on_auth_user_created` creates a profile row on sign-up
- **Seed data**: 8 categories + 6 sample products

---

## 🌐 Deployment & Configuration

- **Dev**: `npm run dev` → Vite dev server on `0.0.0.0:5173`
- **Production**: `npm run build` → `vite preview` via PM2 on port 3000
- **Supabase project**: `qebvufgyqzdklfstzplc.supabase.co`
- **Cloudinary cloud**: `dzairfroid`
- **Font**: Google Fonts Cairo (Arabic-optimized)
- **Routing**: `_redirects` file in `public/` for SPA fallback
