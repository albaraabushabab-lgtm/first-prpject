# Bara Tech — Software Company Website & E-Store

A responsive, three-page static web application built with semantic HTML5, CSS3 (custom properties & CSS logical properties), and vanilla JavaScript (ES6+), without frameworks or build tools.

## Project Structure

```text
.
├── index.html          # Bilingual (EN/AR) landing page with LTR/RTL support
├── store.html          # Live E-Store powered by the Fake Store API
├── legal.html          # Bilingual Privacy Policy & Terms and Conditions tabs
├── css/
│   └── styles.css      # Shared design tokens, light/dark themes, logical CSS, footer
├── js/
│   ├── shared.js       # Theme persistence, mobile menu, and i18n/RTL helpers
│   ├── landing.js      # Headroom header, IntersectionObserver reveal, tap tooltips
│   ├── store.js        # API fetch, skeletons, debounced search, sort, pagination, cart
│   └── legal.js        # Hash-synced accessible tabs & bilingual translation
├── images/
│   └── hero.webp       # Studio engineering team hero image
└── screenshots/        # Responsive UI & Network tab verification screenshots
```

## Implemented Features

### Shared Across All Pages
- **Identical Footer:** Same semantic HTML, relative links (`index.html`, `store.html`, `legal.html#privacy`, `legal.html#terms`), and shared CSS across all three files.
- **Light & Dark Themes:** Honors `prefers-color-scheme` by default, with a header toggle persisted in `localStorage` (`Bara Tech-theme`) using CSS custom properties.
- **Responsive Design:** Verified without horizontal overflow at mobile (`375px`), tablet (`768px`), and desktop (`1280px`).
- **Relative Paths:** All links, stylesheets, scripts, and assets use relative paths so the site works directly from disk (`file://`) or any subdirectory.

### 1. Landing Page (`index.html`)
- Semantic layout (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) with a single `<h1>`, `<h2>` per section, and `<h3>` per card.
- **Headroom Header:** Hides when scrolling down, returns when scrolling up, and stays visible at the top of the page.
- **Scroll Animations:** Below-the-fold sections animate once on first reveal via `IntersectionObserver` and disable automatically under `prefers-reduced-motion: reduce`.
- **Projects Showcase:**
  - **E-Store** links directly to `store.html`.
  - **CloudPulse Telemetry** and **LedgerFlow Billing** are marked `aria-disabled="true"` with a `"Coming soon"` badge and an `"Unavailable"` tooltip shown on hover, keyboard focus (`:focus-visible`), and mobile tap.
- **Bilingual RTL/LTR Toggle:** Switches `<html lang dir>` between English (`ltr`) and Arabic (`rtl`) using CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`, `text-align: start`) and flips directional icons.

### 2. E-Store (`store.html`)
- **Fake Store API Integration:** Fetches `/products` and `/products/categories` once on load, then runs **filter -> search -> sort -> paginate** in memory.
- **States:** Skeleton cards and category pills during loading, empty state (`No products match "..."`) with one-click filter reset, and error state (`Could not load products`) with retry.
- **Debounced Search (`300ms`):** Filters product titles and logs executions (`[search] running for "..."`) to the console.
- **Category Filter & Price Sort:** Dynamic category pills paired with Low-to-High and High-to-Low sorting.
- **Pagination:** 8 products per page with Previous/Next controls, page numbers, and `Showing X–Y of Z` indicator; filter/search/sort changes reset to page 1.
- **Grid / List View Toggle:** Toggles a single `.is-list-view` class on the product container, updates `aria-pressed`, and persists the preference in `localStorage`.
- **Modals & Persistent Cart:** Native `<dialog>` modals (`showModal()`) for Product Details and Shopping Cart with dimmed backdrop, scroll lock, `Esc`/backdrop/close-button dismissal, focus restoration, quantity controls (`+` / `−` / `Remove`), and `localStorage` persistence.
- **XSS Safety:** All API strings are inserted with `textContent` and `createElement`—never raw `innerHTML`.

### 3. Legal Page (`legal.html`)
- **Accessible Tabs:** `Privacy Policy` (`#privacy`) and `Terms and Conditions` (`#terms`) supporting mouse clicks, keyboard arrows (`ArrowLeft`/`ArrowRight`/`Home`/`End`), and URL hash routing (including footer links while already on `legal.html`).
- **Bilingual RTL Support:** Mirrors layout and legal content between English (`ltr`) and Arabic (`rtl`).

## Screenshots

### Landing Page (Light, Dark, Arabic RTL & Mobile 375px)
![Landing Page Desktop Light](screenshots/landing-desktop-light.png)
![Landing Page Desktop Dark](screenshots/landing-desktop-dark.png)
![Landing Page Arabic RTL](screenshots/landing-rtl-ar.png)
![Landing Page Mobile 375px](screenshots/landing-mobile-375.png)

### E-Store (Grid Desktop, List Tablet 768px & Cart Modal)
![E-Store Desktop Grid](screenshots/store-desktop-grid.png)
![E-Store Tablet 768px List View](screenshots/store-tablet-768.png)
![E-Store Cart Dialog](screenshots/store-cart-dialog.png)

### Legal Tabs (Arabic RTL)
![Legal Page Tabs RTL](screenshots/legal-tabs-rtl.png)

### DevTools Network Tab (`products` & `categories` HTTP 200)
![Chrome DevTools Network Tab](screenshots/store-network-tab.png)
