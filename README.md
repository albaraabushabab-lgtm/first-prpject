# Bara Tech — Software Company Website & E-Store

**Live demo:** [https://albaraabushabab-lgtm.github.io/first-prpject/](https://albaraabushabab-lgtm.github.io/first-prpject/)

A polished, responsive three-page static website for **Bara Tech**, built with semantic HTML5, CSS3 (custom properties, logical properties, layered gradient + frosted-glass surfaces), and vanilla JavaScript (ES6+) — no frameworks or build tools. It includes an Arabic/English bilingual interface with full RTL support, light/dark themes, and a live product catalog powered by the Fake Store API.

## Project Structure

```text
.
├── index.html          # Bilingual (EN/AR) landing page with LTR/RTL support
├── store.html          # Live E-Store powered by the Fake Store API
├── legal.html          # Bilingual Privacy Policy & Terms and Conditions tabs
├── css/
│   └── styles.css      # Design tokens, gradient/glass background, light/dark themes
├── js/
│   ├── shared.js       # Theme persistence, mobile menu, and i18n/RTL helpers
│   ├── landing.js      # Headroom header, IntersectionObserver reveal, tap tooltips
│   ├── store.js        # API fetch, search, sort, pagination, cart, confirm dialog
│   └── legal.js        # Hash-synced accessible tabs & bilingual translation
├── images/
│   └── hero.webp       # Studio engineering team hero image
└── screenshots/        # Responsive UI & verification screenshots
```

## Implemented Features

### Shared Across All Pages
- **Layered Glass Background:** Slowly drifting multi-radial gradient with floating frosted-glass card layers; tuned for both light and dark themes and kept calm with fixed pseudo-element layers.
- **Polished Motion & Buttons:** Staggered entrance animations for hero, sections, cards, store items, dialogs, and legal tabs, plus gradient-filled buttons with a soft light sweep on hover. All motion respects `prefers-reduced-motion: reduce`.
- **Identical Footer:** Same semantic HTML and relative links (`index.html`, `store.html`, `legal.html#privacy`, `legal.html#terms`) across all pages.
- **Light & Dark Themes:** Honors `prefers-color-scheme` by default, with a header toggle persisted in `localStorage` (`bara-tech-theme`).
- **Bilingual RTL/LTR Toggle:** Arabic/English switching with CSS logical properties and `html[dir]` support across every page.
- **Responsive Design:** Verified at mobile (`375px`), tablet (`768px`), and desktop (`1280px`), with no horizontal overflow.
- **Relative Paths:** All assets and links work from `file://` or a GitHub Pages subdirectory.

### 1. Landing Page (`index.html`)
- Semantic layout with a single `<h1>`, section headings, and accessible cards.
- Headroom header that hides on scroll down and returns on scroll up.
- Scroll-reveal animations that disable automatically under `prefers-reduced-motion: reduce`.
- Service cards with matching imagery and a compact browser-preview mockup for the E-Store project.
- Project cards: E-Store links to `store.html`; upcoming products show accessible “Coming soon” tooltips.

### 2. E-Store (`store.html`)
- Fetches `/products` and `/products/categories` once, then filters, searches, sorts, and paginates in memory.
- Loading skeletons, empty state, and error state with retry.
- Debounced search (`300ms`), category pills, price sorting, and 8-item pagination.
- Grid/list view toggle persisted in `localStorage`.
- Native `<dialog>` modals for product details, shopping cart, and a themed remove-confirmation dialog.
- Persistent cart with quantity controls and confirmation before removing items.
- XSS-safe rendering using `textContent` and `createElement` only.

### 3. Legal Page (`legal.html`)
- Accessible Privacy Policy and Terms tabs with mouse, keyboard arrows, Home/End, and hash routing.
- Arabic RTL support with fully translated content.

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

## Deployment
The site is published with GitHub Pages from the `main` branch. Update `main` and the live demo at the URL above will reflect the changes.
