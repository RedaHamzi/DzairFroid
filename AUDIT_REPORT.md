# DzairFroid Application Audit Report

This document identifies the problems found in the DzairFroid repository across code practices, UI/UX, translations, and performance.

## 1. Code Bad Practices
| Location | Issue | Impact |
| :--- | :--- | :--- |
| `AdminProducts.tsx`, `AdminCategories.tsx` | Use of `any` type for Supabase responses and complex objects. | Loss of type safety, potential runtime errors. |
| `AdminLayout.tsx` | Navigation items defined with `fallback` strings instead of relying solely on i18n keys. | Maintenance burden; translations are scattered. |
| `HomePage.tsx` | Inline logic for fetching multiple data sources without robust error handling per source. | One failing request might block the entire page or show inconsistent state. |
| `App.tsx` | Use of standard `<a>` tag for 404 "Go Home" link instead of `react-router-dom` `Link`. | Causes full page reload, breaking SPA state. |

## 2. Bad UI Components
| Component | Issue | Recommendation |
| :--- | :--- | :--- |
| `Admin` Pages | Use of `window.confirm` for deletions. | Replace with a custom `ConfirmDialog` component using the existing `Modal` system. |
| `LanguageSwitcher.tsx` | Hardcoded "Change language" title and fixed positioning that might overlap on small screens. | Use `t()` for the title and improve responsive positioning. |
| `AdminLayout.tsx` | Sidebar toggle logic uses `translate-x-full` which might be inverted in RTL if not handled carefully. | Ensure `right-0` vs `left-0` is dynamic based on language. |

## 3. UI Translation & RTL Issues
| Issue | Description |
| :--- | :--- |
| **Inverted Arrows** | In `AdminLayout.tsx` (line 77) and `HomePage.tsx` (line 130), arrows like `ChevronLeft` or `ArrowLeft` are used without proper RTL flipping or are manually flipped in a way that might conflict with global `dir="rtl"`. |
| **Missing Translations** | Many keys used in `AdminProducts.tsx` (e.g., `admin.imagesUploaded`, `admin.saveError`) are missing from `public/locales/ar/translation.json` and `fr/translation.json`. |
| **Hardcoded Strings** | `HomePage.tsx` contains hardcoded Arabic/French strings in the database setup notice (lines 99-102). `LanguageSwitcher.tsx` has a hardcoded "Change language" string. |
| **Admin Language Switcher** | The Admin panel lacks a language switcher, forcing admins to go back to the home page to change language. |

## 4. Performance & Latency
| Area | Issue | Impact |
| :--- | :--- | :--- |
| **Data Fetching** | `HomePage.tsx` and `AdminProducts.tsx` fetch all data on every mount without any caching mechanism. | Increased latency on navigation and unnecessary Supabase usage. |
| **Image Loading** | No "blur-up" or specific loading states for product images in lists. | "Jumpy" UI as images load. |
| **State Management** | Over-reliance on local state for data that could be shared (e.g., categories list), leading to redundant API calls across different pages. | Higher latency and increased API costs. |

## 5. State Management
| Issue | Description |
| :--- | :--- |
| **Prop Drilling** | Some components might be passing state down too many levels instead of using the existing Contexts. |
| **Context Overuse** | `LanguageContext.tsx` manually mutates `document.documentElement` in multiple places, which can lead to race conditions with React's rendering cycle. |

---
**Next Steps:** I will proceed to fix these issues systematically, starting with the shared components and then moving to page-specific fixes.
