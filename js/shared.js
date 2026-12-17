/* ==========================================================================
   Bara Tech - Shared Utilities (Theme, Mobile Navigation, i18n Helpers)
   ========================================================================== */

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "bara-tech-theme";
  const LANG_STORAGE_KEY = "bara-tech-lang";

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

    const savedLang = getSavedLang();
    document.documentElement.lang = savedLang;
    document.documentElement.dir = savedLang === "ar" ? "rtl" : "ltr";
  }

  function getPreferredTheme() {
    const savedTheme = getStorageItem(THEME_STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    const safeTheme = theme === "dark" ? "dark" : "light";
    const isDark = safeTheme === "dark";

    document.documentElement.setAttribute("data-theme", safeTheme);
    setStorageItem(THEME_STORAGE_KEY, safeTheme);

    const themeToggleBtn = document.getElementById("theme-toggle");
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }

    const moonIcon = document.querySelector('[data-theme-icon="moon"]');
    const sunIcon = document.querySelector('[data-theme-icon="sun"]');
    if (moonIcon && sunIcon) {
      moonIcon.hidden = isDark;
      sunIcon.hidden = !isDark;
    }

    const label = document.querySelector("[data-theme-label]");
    if (label) {
      const lang = getSavedLang();
      if (lang === "ar") {
        label.textContent = isDark ? "فاتح" : "داكن";
      } else {
        label.textContent = isDark ? "Light" : "Dark";
      }
    }
  }

  function initTheme() {
    applyTheme(getPreferredTheme());

    const themeToggleBtn = document.getElementById("theme-toggle");
    if (!themeToggleBtn) return;

    themeToggleBtn.addEventListener("click", () => {
      const currentTheme =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "dark"
          : "light";
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
  }

  function initMobileNav() {
    const toggleBtn = document.getElementById("mobile-menu-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggleBtn || !nav) return;

    function closeNav() {
      nav.classList.remove("is-open");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-label", "Open navigation menu");
    }

    function openNav() {
      nav.classList.add("is-open");
      toggleBtn.setAttribute("aria-expanded", "true");
      toggleBtn.setAttribute("aria-label", "Close navigation menu");
    }

    toggleBtn.addEventListener("click", () => {
      const isOpen = nav.classList.contains("is-open");
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        toggleBtn.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 900 && nav.classList.contains("is-open")) {
        closeNav();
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
      langToggleText: "العربية",
      skipToContent: "Skip to main content",
      langToggleAria: "Switch language to Arabic"
    },
    ar: {
      brandName: "Bara Tech",
      navHome: "الرئيسية",
      navServices: "الخدمات",
      navProjects: "المشاريع",
      navContact: "تواصل معنا",
      navStore: "المتجر",
      navLegal: "الشؤون القانونية",
      navPrivacy: "سياسة الخصوصية",
      navTerms: "الشروط والأحكام",
      footerTagline:
        "نبني منصات ويب موثوقة وأدوات للمطورين وحلول تجارة رقمية متكاملة.",
      footerCopy: "© 2026 Bara Tech. جميع الحقوق محفوظة.",
      langToggleText: "English",
      skipToContent: "تخطي إلى المحتوى الرئيسي",
      langToggleAria: "التبديل إلى اللغة الإنجليزية"
    }
  };

  function getSavedLang() {
    return getStorageItem(LANG_STORAGE_KEY) === "ar" ? "ar" : "en";
  }

  let pageTranslations = null;

  function registerPageTranslations(translations) {
    pageTranslations = translations || null;
  }

  function applyPageLanguage(lang, translations) {
    const safeLang = lang === "ar" ? "ar" : "en";
    const dir = safeLang === "ar" ? "rtl" : "ltr";
    const pageT = translations || pageTranslations || null;

    document.documentElement.lang = safeLang;
    document.documentElement.dir = dir;
    setStorageItem(LANG_STORAGE_KEY, safeLang);

    const merged = Object.assign(
      {},
      COMMON_TRANSLATIONS[safeLang],
      pageT ? pageT[safeLang] : {}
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

    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const key = el.getAttribute("data-i18n-alt");
      if (key && Object.prototype.hasOwnProperty.call(merged, key)) {
        el.setAttribute("alt", merged[key]);
      }
    });

    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key && Object.prototype.hasOwnProperty.call(merged, key)) {
        el.setAttribute("title", merged[key]);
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

  function initLanguageToggle() {
    const langBtn = document.getElementById("lang-toggle");
    if (!langBtn || langBtn.dataset.langBound === "1") return;
    langBtn.dataset.langBound = "1";
    langBtn.addEventListener("click", () => {
      const nextLang = getSavedLang() === "ar" ? "en" : "ar";
      applyPageLanguage(nextLang, pageTranslations);
      document.dispatchEvent(new CustomEvent("bara:languagechange", { detail: { lang: nextLang } }));
    });
  }

  applyInitialRootPreferences();

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileNav();
    initLanguageToggle();
    applyPageLanguage(getSavedLang(), pageTranslations);
  });

  window.BaraTechShared = {
    getStorageItem,
    setStorageItem,
    getSavedLang,
    applyPageLanguage,
    applyTheme,
    registerPageTranslations,
    initLanguageToggle
  };
})();