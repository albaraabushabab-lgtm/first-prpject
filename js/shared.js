/* ==========================================================================
   Bara Tech — Shared Utilities (Theme, Mobile Navigation, i18n Helpers)
   ========================================================================== */

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "Bara Tech-theme";
  const LANG_STORAGE_KEY = "Bara Tech-lang";

  function getStorageItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function setStorageItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  function applyInitialRootPreferences() {
    const savedTheme = getStorageItem(THEME_STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.setAttribute("data-theme", savedTheme);
    }

    const isStorePage = /(?:^|\/)store\.html$/i.test(window.location.pathname);
    if (!isStorePage && getStorageItem(LANG_STORAGE_KEY) === "ar") {
      document.documentElement.lang = "ar";
      document.documentElement.dir = "rtl";
    }
  }

  applyInitialRootPreferences();

  function getPreferredTheme() {
    const saved = getStorageItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") {
      return saved;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    const toggleBtn = document.getElementById("theme-toggle");
    if (!toggleBtn) return;

    const isDark = theme === "dark";
    toggleBtn.setAttribute("aria-pressed", String(isDark));

    const sunIcon = toggleBtn.querySelector("[data-theme-icon='sun']");
    const moonIcon = toggleBtn.querySelector("[data-theme-icon='moon']");
    const label = toggleBtn.querySelector("[data-theme-label]");

    if (sunIcon) sunIcon.toggleAttribute("hidden", !isDark);
    if (moonIcon) moonIcon.toggleAttribute("hidden", isDark);

    if (label) {
      const lang = document.documentElement.lang === "ar" ? "ar" : "en";
      label.textContent = isDark
        ? lang === "ar"
          ? "فاتح"
          : "Light"
        : lang === "ar"
          ? "داكن"
          : "Dark";
    }
  }

  function initTheme() {
    applyTheme(getPreferredTheme());

    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const current =
          document.documentElement.getAttribute("data-theme") === "dark"
            ? "dark"
            : "light";
        const next = current === "dark" ? "light" : "dark";
        setStorageItem(THEME_STORAGE_KEY, next);
        applyTheme(next);
      });
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaQuery.addEventListener("change", (event) => {
      if (!getStorageItem(THEME_STORAGE_KEY)) {
        applyTheme(event.matches ? "dark" : "light");
      }
    });
  }

  function initMobileNav() {
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggleBtn || !nav) return;

    function closeNav() {
      nav.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
    }

    toggleBtn.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        closeNav();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        toggleBtn.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !toggleBtn.contains(event.target)
      ) {
        closeNav();
      }
    });
  }

  const COMMON_TRANSLATIONS = {
    en: {
      brandName: "Bara Tech",
      navHome: "Home",
      navServices: "Services",
      navProjects: "Projects",
      navContact: "Contact",
      navStore: "Store",
      navLegal: "Legal",
      navPrivacy: "Privacy Policy",
      navTerms: "Terms and Conditions",
      footerTagline:
        "Engineering reliable web platforms, developer tools, and digital commerce.",
      footerCopy: "© 2026 Bara Tech. All rights reserved.",
      langToggleText: "العربية"
    },
    ar: {
      brandName: "ستوديو نوفرا",
      navHome: "الرئيسية",
      navServices: "الخدمات",
      navProjects: "المشاريع",
      navContact: "تواصل معنا",
      navStore: "المتجر",
      navLegal: "السياسات",
      navPrivacy: "سياسة الخصوصية",
      navTerms: "الشروط والأحكام",
      footerTagline:
        "نبني منصات ويب موثوقة، وأدوات للمطورين، وحلول تجارة إلكترونية متكاملة.",
      footerCopy: "© 2026 ستوديو نوفرا. جميع الحقوق محفوظة.",
      langToggleText: "English"
    }
  };

  function getSavedLang() {
    return getStorageItem(LANG_STORAGE_KEY) === "ar" ? "ar" : "en";
  }

  function applyPageLanguage(lang, pageTranslations) {
    const safeLang = lang === "ar" ? "ar" : "en";
    const dir = safeLang === "ar" ? "rtl" : "ltr";

    document.documentElement.lang = safeLang;
    document.documentElement.dir = dir;
    setStorageItem(LANG_STORAGE_KEY, safeLang);

    const merged = Object.assign(
      {},
      COMMON_TRANSLATIONS[safeLang],
      pageTranslations ? pageTranslations[safeLang] : {}
    );

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && Object.prototype.hasOwnProperty.call(merged, key)) {
        el.textContent = merged[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key && Object.prototype.hasOwnProperty.call(merged, key)) {
        el.setAttribute("placeholder", merged[key]);
      }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      if (key && Object.prototype.hasOwnProperty.call(merged, key)) {
        el.setAttribute("aria-label", merged[key]);
      }
    });

    const langBtn = document.getElementById("lang-toggle");
    if (langBtn) {
      langBtn.setAttribute("aria-pressed", String(safeLang === "ar"));
    }

    // Re-sync theme label text after language switch
    const currentTheme =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    applyTheme(currentTheme);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileNav();
  });

  window.Bara TechShared = {
    getStorageItem,
    setStorageItem,
    getSavedLang,
    applyPageLanguage,
    applyTheme
  };
})();
