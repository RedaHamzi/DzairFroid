# RYLFroid — Detailed Project Description



## 🛠️ Technology Stack

### Frontend
| Technology | Version | Role |
|---|---|---|
| **React** | 19.x | UI framework |
| **TypeScript** | ~5.9 | Type safety |
| **Vite** | 8.x | Build tool & dev server |
| **Tailwind CSS** | 4.x (via `@tailwindcss/vite`) | Utility-first CSS |
| **React Router DOM** | 7.x | Client-side SPA routing |
| **Zustand** | 5.x | Global state management (auth, cart, language) |
| **i18next** + `react-i18next` | Latest | Internationalization (AR ↔ FR) |
| **Lucide React** / **Heroicons** | 1.7 / 2.2 | Icon libraries |
| **React Hot Toast** | 2.6 | Toast notifications |

### Backend (BaaS)
| Service | Role |
|---|---|
| **Supabase** | Auth (email/password), PostgreSQL database, Row Level Security (RLS), real-time |
| **Cloudinary** | Image hosting, upload, on-the-fly optimization (resize/format/quality) |

### Deployment
| Tool | Role |
|---|---|
| **PM2** (`ecosystem.config.cjs`) | Process manager — runs `vite preview` on port 3000 |
| **Google Fonts (Cairo)** | Arabic-optimized web typography |

---

## 📁 Full Project Structure

```
RYLFroidTest1/
├── public/
│   ├── locales/
│   │   ├── ar/translation.json       # Arabic UI translations
│   │   └── fr/translation.json       # French UI translations
│   ├── favicon.svg
│   ├── icons.svg
│   └── _redirects                    # SPA fallback for hosting
├── src/
│   ├── App.tsx                       # Root: routing, providers, layout wrappers
│   ├── main.tsx                      # Entry point (ReactDOM.createRoot)
│   ├── index.css                     # Global styles + Tailwind imports
│   ├── App.css                       # App-level custom CSS
│   ├── context/
│   │   ├── AuthContext.tsx           # (Legacy) Auth context re-exports
│   │   ├── CartContext.tsx           # (Legacy) Cart context re-exports
│   │   └── LanguageContext.tsx       # (Legacy) Language context re-exports
│   ├── store/                        # ⭐ Zustand stores (actual state logic)
│   │   ├── useAuthStore.ts           # Auth: session, profile, admin detection
│   │   ├── useCartStore.ts           # Cart: items, add/remove, localStorage sync
│   │   └── useLanguageStore.ts       # Language: AR/FR toggle, RTL/LTR direction
│   ├── lib/
│   │   ├── supabase.ts              # Supabase client initialization
│   │   ├── cloudinary.ts            # Cloudinary upload & image optimization
│   │   ├── constants.ts             # Contact info (phone, email, social, hours)
│   │   └── i18n.ts                  # i18next config (HTTP backend, detection)
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces (Profile, Product, etc.)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx           # Top nav: search, cart badge, language switcher
│   │   │   └── Footer.tsx           # Footer: links, contact info, social
│   │   ├── shop/
│   │   │   ├── ProductCard.tsx      # Product card with image, price, badges
│   │   │   └── ProductQuickView.tsx # Modal quick-view for products
│   │   └── ui/
│   │       ├── Badge.tsx            # Reusable badge
│   │       ├── Button.tsx           # Button with loading spinner
│   │       ├── ConfirmDialog.tsx    # Confirm/cancel modal
│   │       ├── Input.tsx            # Input, Select, Textarea components
│   │       ├── LanguageSwitcher.tsx  # AR ↔ FR toggle
│   │       └── Modal.tsx            # Generic modal wrapper
│   └── pages/
│       ├── HomePage.tsx             # Hero slider, categories, featured/new products
│       ├── ShopPage.tsx             # Full catalog: filters, sort, search, quick-view
│       ├── ProductPage.tsx          # Product detail: gallery, price, add-to-cart
│       ├── CartPage.tsx             # Cart: items, checkout modal, wilaya selection
│       ├── AboutPage.tsx            # About the company
│       ├── ContactPage.tsx          # Contact form → Supabase
│       ├── ProfilePage.tsx          # User profile edit (protected)
│       ├── OrdersPage.tsx           # User order history (protected)
│       ├── auth/
│       │   ├── LoginPage.tsx        # Sign in
│       │   ├── RegisterPage.tsx     # Sign up
│       │   ├── ForgotPasswordPage.tsx # Request password reset
│       │   └── ResetPasswordPage.tsx  # Set new password
│       └── admin/
│           ├── AdminLayout.tsx      # Admin sidebar + nested routing
│           ├── AdminDashboard.tsx   # KPIs: products, orders, users, revenue
│           ├── AdminProducts.tsx    # Product CRUD + Cloudinary image upload
│           ├── AdminCategories.tsx  # Category CRUD
│           ├── AdminOrders.tsx      # Order management + status updates
│           ├── AdminUsers.tsx       # User management + role assignment
│           └── AdminContacts.tsx    # Contact message management
├── supabase_schema.sql              # Complete DB schema + seed data
├── supabase_patches.sql             # Incremental DB patches
├── fix_is_admin.sql                 # RLS recursion fix
├── db_schema.md                     # DB schema documentation
├── app_description.md               # Existing app description doc
├── AUDIT_REPORT.md                  # Application audit report
├── ecosystem.config.cjs             # PM2 production config
├── vite.config.ts                   # Vite configuration
└── package.json                     # Dependencies & scripts
```

---

## 📄 Pages & Routes

### Public Pages
| Route | Page | Key Features |
|---|---|---|
| `/` | **HomePage** | Hero slider (3 auto-rotating slides), trust badges, category grid, featured products, new arrivals, promo banner |
| `/shop` | **ShopPage** | Product grid, sorting (newest/price/name), category sidebar, special filters (featured/new/sale), mobile bottom-sheet filter, URL-param search, quick-view modal |
| `/product/:id` | **ProductPage** | Image gallery, price + crossed-out original price, stock status, brand, category, description, add-to-cart, related products |
| `/cart` | **CartPage** | Cart items with quantity ±, order summary, checkout modal (name, phone, address, 58-wilaya selector, notes), stock validation |
| `/about` | **AboutPage** | Company info, stats, values |
| `/contact` | **ContactPage** | Contact form → saved to `contacts` table |

### Auth Pages (no Navbar/Footer)
| Route | Page |
|---|---|
| `/login` | Email/password sign-in (redirects to cart if from checkout) |
| `/register` | Sign-up with name, phone, email, password; auto-creates profile |
| `/forgot-password` | Request password reset email |
| `/reset-password` | Set new password from reset link |

### Protected Pages (requires login)
| Route | Page |
|---|---|
| `/profile` | View/edit profile (name, phone, address, wilaya) |
| `/orders` | Order history with status tracking, cancel pending orders |

### Admin Pages (requires `role = 'admin'`)
| Route | Page |
|---|---|
| `/admin` | Dashboard: KPI cards (products, orders, users, messages, revenue in RYLFroidD), recent orders |
| `/admin/products` | Full CRUD: bilingual names/descriptions, Cloudinary image upload with drag-and-drop, price/stock/SKU/brand/tags, featured/new/sale toggles |
| `/admin/categories` | CRUD: bilingual name/description, slug, image URL |
| `/admin/orders` | View all orders, update status lifecycle: `pending → confirmed → processing → shipped → delivered` (or `cancelled`) |
| `/admin/users` | View users, promote/demote admin role |
| `/admin/contacts` | View messages, mark read/replied, delete |

---

## ⚙️ Core Features

### 1. Bilingual Internationalization (i18n)
- **Arabic (default, RTL)** and **French (LTR)**
- Translations loaded via HTTP backend from `/locales/{lng}/translation.json`
- Language detection: `localStorage` → browser language
- Dynamic `dir` attribute on root layout
- All UI text, labels, currency formatting are locale-aware

### 2. Authentication & Authorization
- **Supabase Auth** (email/password)
- Auto-profile creation via PostgreSQL trigger (`on_auth_user_created`)
- **Role-based access**: `customer` (default) / `admin`
- `ProtectedRoute` guard → any authenticated user
- `AdminRoute` guard → `role = 'admin'` only
- `is_admin()` SQL function (SECURITY DEFINER to avoid RLS recursion)

### 3. State Management (Zustand)
| Store | Responsibilities |
|---|---|
| `useAuthStore` | Supabase session listener, profile fetching with retry, sign in/up/out, password reset, admin detection |
| `useCartStore` | Cart items array, add/remove/update quantity, total/count, `localStorage` persistence (`RYLFroid_cart`), clears on logout |
| `useLanguageStore` | AR/FR language toggle, RTL/LTR direction, `localStorage` persistence |

> [!NOTE]
> The `context/` files exist as legacy wrappers — actual state logic lives in the `store/` Zustand stores.

### 4. Product Management
- Bilingual names and descriptions (AR + FR fields)
- Multiple images via Cloudinary (array of URLs)
- Badges: `featured`, `is_new`, `is_on_sale`
- Price + original price (discount display)
- Stock tracking, SKU, brand, tags

### 5. Shopping Cart
- Client-side with `localStorage` persistence
- Add, remove, update quantity
- Real-time total and item count
- Clears on logout

### 6. Checkout & Orders
- **Cash on delivery** only
- Requires: name, phone, address, wilaya (all 58 Algerian wilayas)
- **Requires authentication** — redirects to login if unauthenticated
- Stock validation before order placement
- Status lifecycle: `pending → confirmed → processing → shipped → delivered` (or `cancelled`)
- Users can cancel pending orders; admins update all statuses

### 7. Image Handling
- Upload to **Cloudinary** (cloud: `RYLFroidfroid`, preset: `RYLFroidfroid_products`)
- On-the-fly optimization: auto resize, quality, format
- Fallback avatars via `ui-avatars.com`

### 8. Contact System
- Public form (no auth needed)
- Saved to `contacts` table with `unread` / `read` / `replied` status
- Admin management panel

---

## 🗄️ Database Schema (Supabase PostgreSQL)

### Tables
| Table | Purpose | Key Fields |
|---|---|---|
| `profiles` | User profiles (linked to `auth.users`) | `id`, `email`, `full_name`, `phone`, `address`, `wilaya`, `role` |
| `categories` | Product categories | `id`, `name`, `name_ar`, `name_fr`, `slug`, `description`, `image_url` |
| `products` | Product catalog | `id`, `name`, `name_fr`, `description`, `description_fr`, `price`, `original_price`, `images[]`, `stock`, `featured`, `is_new`, `is_on_sale`, `sku`, `brand`, `tags[]` |
| `orders` | Customer orders | `id`, `user_id`, `status`, `total`, `customer_name`, `customer_phone`, `customer_address`, `customer_wilaya`, `notes` |
| `order_items` | Line items per order | `id`, `order_id`, `product_id`, `quantity`, `price`, `product_name`, `product_image` |
| `contacts` | Contact form submissions | `id`, `name`, `email`, `phone`, `message`, `status` |

### Security Model (RLS)
- All tables have **Row Level Security enabled**
- Users can only read/update their own profile and orders
- Products and categories are **publicly readable**
- Admin access via `is_admin()` SECURITY DEFINER function (avoids RLS recursion)
- Orders and contacts allow anonymous INSERT (for checkout and contact form)

### Triggers & Functions
- `handle_new_user()` — auto-creates a `profiles` row on user sign-up
- `is_admin()` — checks if current user has `role = 'admin'` (bypasses RLS)

### Seed Data
- **8 categories**: Climatisation, Réfrigérateur, Machines à Laver, Outillage, Clim Auto, Chauffe-bain, Pièces Conti, Pétrin-Batteur
- **6 sample products**: pumps, thermometers, relays, thermocouples, hoses, air fryers

---

## 🌐 Configuration & Deployment

| Item | Value |
|---|---|
| Dev server | `npm run dev` → Vite on `0.0.0.0:5173` |
| Production | `npm run build` → `vite preview` via PM2 on port 3000 |
| Supabase project | `qebvufgyqzdklfstzplc.supabase.co` |
| Cloudinary cloud | `RYLFroidfroid` (preset: `RYLFroidfroid_products`) |
| Font | Google Fonts **Cairo** (Arabic-optimized) |
| SPA fallback | `_redirects` in `public/` |

---

## 📊 Current Status

| Feature | Status |
|---|---|
| TypeScript strict build | ✅ |
| i18n AR/FR with public locale files | ✅ |
| Auth login/logout/profile | ✅ |
| RLS (no recursion) | ✅ |
| Products display | ✅ |
| Image preview | ✅ |
| Mobile responsive (no hover) | ✅ |
| Popup animations | ✅ |
| Password reset flow | ✅ |
| Dev server currently running | ✅ |
