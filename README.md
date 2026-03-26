# DzFroid - متجر التبريد والتكييف

Clone complet de https://dzfroid.com — boutique e-commerce algérienne spécialisée dans les pièces détachées froid & climatisation.

## 🌐 URLs
- **App (sandbox)**: https://3000-iazto2ebu2mqqhz8zv6fk-dfc00ec5.sandbox.novita.ai
- **GitHub**: https://github.com/RedaHamzi/DzairFroidTest1
- **Supabase**: https://supabase.com/dashboard/project/qebvufgyqzdklfstzplc

## ✅ Fonctionnalités complètes

### Pages publiques
- **Accueil** `/` — Hero slider, catégories, produits vedettes, nouveautés, bannière promo
- **Boutique** `/shop` — Grille de produits, filtres, tri, recherche, quick view
- **Produit** `/product/:id` — Galerie d'images, quantité, add to cart, produits similaires
- **Panier** `/cart` — Gestion panier, formulaire de commande, sélecteur wilaya
- **À propos** `/about` — Stats, valeurs, mission
- **Contact** `/contact` — Formulaire sauvegardé dans Supabase

### Auth (Supabase Auth)
- Login / Register / Forgot Password
- Profile avec refresh automatique
- Profil utilisateur (nom, téléphone, adresse, wilaya)
- Mes commandes

### Admin Panel `/admin`
- Dashboard (stats revenus, commandes, produits, utilisateurs)
- Produits (CRUD, upload Cloudinary)
- Commandes (vue/mise à jour statut)
- Catégories (CRUD avec images)
- Utilisateurs (voir/promouvoir admin)
- Messages/contacts

### i18n Bilingue 🇩🇿🇫🇷
- **Arabe** (RTL) et **Français** (LTR)
- Fichiers de traduction dans `/public/locales/ar/translation.json` et `/public/locales/fr/translation.json`
- Détection automatique, sauvegardée dans localStorage
- Switcher de langue dans la navbar et les pages auth

## 🚀 Configuration Supabase OBLIGATOIRE

**ÉTAPE 1** — Allez sur https://supabase.com/dashboard/project/qebvufgyqzdklfstzplc/sql/new

**ÉTAPE 2** — Copiez et exécutez le contenu du fichier `supabase_schema.sql`

Ce script:
- Crée les tables: `profiles`, `categories`, `products`, `orders`, `order_items`, `contacts`
- Configure les politiques RLS (sans récursion infinie)
- Crée la fonction `is_admin()` (security definer)
- Crée le trigger `handle_new_user` pour auto-créer le profil
- Insert des données de démonstration (8 catégories + 6 produits exemple)

**Correctif RLS**: La version précédente avait une récursion infinie dans la policy `admin_all_profiles`. Elle est maintenant corrigée avec une fonction SECURITY DEFINER.

## 🔧 Tech Stack

| Composant | Technologie |
|-----------|------------|
| Frontend | React 18 + TypeScript + Vite |
| Styles | Tailwind CSS v4 |
| Auth & DB | Supabase (PostgreSQL + RLS) |
| Stockage images | Cloudinary |
| i18n | react-i18next + i18next-http-backend |
| Routage | React Router v7 |
| State Cart | Context API + localStorage |
| Notifications | react-hot-toast |
| Icons | Lucide React |

## 📁 Structure

```
src/
├── components/
│   ├── layout/          Navbar, Footer
│   ├── shop/            ProductCard, ProductQuickView
│   ├── admin/           AdminXxx composants
│   └── ui/              Button, Input, Modal, LanguageSwitcher
├── context/
│   ├── AuthContext.tsx  Auth + profil Supabase
│   ├── CartContext.tsx  Panier local (localStorage)
│   └── LanguageContext.tsx  AR/FR + direction RTL/LTR
├── lib/
│   ├── supabase.ts      Client Supabase
│   ├── cloudinary.ts    Upload images
│   └── i18n.ts          Config react-i18next
├── pages/
│   ├── admin/           Dashboard, Products, Orders, Categories, Users, Contacts
│   ├── auth/            Login, Register, ForgotPassword
│   └── ...              Home, Shop, Product, Cart, About, Contact, Profile, Orders
├── types/index.ts       Types TypeScript
public/
├── locales/
│   ├── ar/translation.json   Traductions arabes
│   └── fr/translation.json   Traductions françaises
```

## 📱 Mobile

- Pas d'effets hover sur mobile (utilisation de `md:hover:*`)
- Menu mobile avec drawer de filtres
- Toutes les animations sont des effets popup (scale)
- Grille 2 colonnes sur mobile, 4 sur desktop

## 🔑 Variables d'environnement

Les clés sont hardcodées pour le développement (Supabase anon key est publique par design):
- Supabase URL: `https://qebvufgyqzdklfstzplc.supabase.co`
- Supabase Anon Key: dans `src/lib/supabase.ts`
- Cloudinary: cloud_name `dzfroid`, preset `dzfroid_products`

## 🛠️ Développement local

```bash
npm install
npm run dev      # Vite dev server
npm run build    # Build production
```

## 📊 Statut

- ✅ Build réussi (TypeScript strict)
- ✅ i18n AR/FR avec fichiers publics
- ✅ Auth login/logout/profile corrigé
- ✅ RLS Supabase corrigé (pas de récursion)
- ✅ Produits affichés correctement
- ✅ Preview images corrigé
- ✅ Mobile responsive sans hover
- ✅ Animations popup sur toutes les interactions
- ⏳ Schéma SQL à appliquer dans Supabase Dashboard
