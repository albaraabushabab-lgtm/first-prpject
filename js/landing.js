/* ==========================================================================
   Bara Tech — Landing Page Interactions
   Headroom header, one-time IntersectionObserver reveals, disabled project
   tap tooltips, and bilingual LTR/RTL toggle.
   ========================================================================== */

(function () {
  "use strict";

  const LANDING_TRANSLATIONS = {
    en: {
      skipToContent: "Skip to main content",
      langToggleAria: "Switch language to Arabic",
      heroBadge: "Software Engineering Studio",
      heroTitle: "We build fast, resilient web software for growing teams.",
      heroDesc:
        "From high-converting storefronts to custom internal platforms, Bara Tech pairs clean architecture with thoughtful user experience.",
      heroPrimaryCta: "Explore Live E-Store",
      heroSecondaryCta: "Start a Project",
      metricUptime: "Production Uptime",
      metricProjects: "Shipped Products",
      metricLatency: "Edge Response",
      heroImageAlt:
        "Bara Tech software engineers collaborating around dual monitors in a modern office",
      servicesEyebrow: "What We Do",
      servicesTitle: "Engineering Services Tailored to Your Roadmap",
      servicesSubtitle:
        "Senior product squads focused on maintainable codebases, accessibility, and measurable performance.",
      service1Title: "Web Application Engineering",
      service1Desc:
        "Accessible, standards-compliant interfaces and modular JavaScript architectures built for long-term scale.",
      service2Title: "E-Commerce & API Integration",
      service2Desc:
        "Fast storefront experiences with real-time catalog filtering, resilient error recovery, and persistent cart state.",
      service3Title: "Design Systems & RTL Localization",
      service3Desc:
        "Token-driven dark and light themes paired with CSS logical properties for seamless Arabic and English layouts.",
      projectsEyebrow: "Selected Work",
      projectsTitle: "Products Built by Our Studio",
      projectsSubtitle:
        "Explore our live storefront demo or preview upcoming studio releases currently in development.",
      project1Badge: "Live Now",
      project1Title: "E-Store",
      project1Desc:
        "Interactive catalog powered by Fake Store API with debounced search, price sorting, grid/list views, and persistent cart.",
      project1Action: "Open Storefront",
      comingSoonBadge: "Coming soon",
      unavailableTooltip: "Unavailable",
      project2Title: "CloudPulse Telemetry",
      project2Desc:
        "Real-time API latency monitoring and incident timeline workspace for distributed engineering teams.",
      project3Title: "LedgerFlow Billing",
      project3Desc:
        "Multi-currency invoicing and usage-based metering SDK designed for B2B SaaS startups.",
      contactEyebrow: "Get in Touch",
      contactTitle: "Let's Build Something Reliable",
      contactSubtitle:
        "Tell us about your software goals and our engineering leads will reply within one business day.",
      contactEmailLabel: "Email",
      contactLocationLabel: "Studio",
      contactLocationValue: "Amman & Remote Worldwide",
      contactHoursLabel: "Availability",
      contactHoursValue: "Sunday – Thursday, 9:00 AM – 6:00 PM",
      formNameLabel: "Your Name",
      formNamePlaceholder: "Layla Hassan",
      formEmailLabel: "Work Email",
      formEmailPlaceholder: "layla@company.com",
      formMessageLabel: "Project Brief",
      formMessagePlaceholder: "Tell us about your timeline and goals...",
      formSubmit: "Send Message",
      formSuccess: "Thanks! Your message has been received by our studio team."
    },
    ar: {
      skipToContent: "تخطي إلى المحتوى الرئيسي",
      langToggleAria: "التبديل إلى اللغة الإنجليزية",
      heroBadge: "ستوديو هندسة برمجيات",
      heroTitle: "نبني برمجيات ويب سريعة وموثوقة للفرق الطموحة.",
      heroDesc:
        "من المتاجر الرقمية عالية الأداء إلى المنصات المخصصة، يجمع ستوديو نوفرا بين البنية البرمجية النظيفة وتجربة الاستخدام المدروسة.",
      heroPrimaryCta: "تصفح المتجر الحي",
      heroSecondaryCta: "ابدأ مشروعك",
      metricUptime: "استقرار التشغيل",
      metricProjects: "منتجًا منجزًا",
      metricLatency: "سرعة الاستجابة",
      heroImageAlt:
        "مهندسو البرمجيات في ستوديو نوفرا يتعاونون أمام شاشات التطوير في مكتب حديث",
      servicesEyebrow: "ما نقدمه",
      servicesTitle: "خدمات هندسية مصممة لخطة نموّك",
      servicesSubtitle:
        "فرق برمجية متخصصة تركز على قابلية الصيانة، وإتاحة الوصول، والأداء القابل للقياس.",
      service1Title: "تطوير تطبيقات الويب",
      service1Desc:
        "واجهات مستخدم متوافقة مع المعايير وهياكل JavaScript معيارية قابلة للتوسع على المدى الطويل.",
      service2Title: "التجارة الإلكترونية وربط الـ APIs",
      service2Desc:
        "تجارب تسوق سريعة مع تصفية فورية للمنتجات، ومعالجة مرنة للأخطاء، وحفظ دائم لسلة المشتريات.",
      service3Title: "أنظمة التصميم ودعم RTL",
      service3Desc:
        "سمات فاتحة وداكنة مبنية على المتغيرات مع خصائص CSS المنطقية لدعم اللغتين العربية والإنجليزية بسلاسة.",
      projectsEyebrow: "أعمال مختارة",
      projectsTitle: "منتجات طوّرها فريقنا",
      projectsSubtitle:
        "جرّب متجرنا الإلكتروني الفعلي أو استعرض الإصدارات القادمة قيد التطوير حاليًا.",
      project1Badge: "متاح الآن",
      project1Title: "المتجر الإلكتروني (E-Store)",
      project1Desc:
        "متجر تفاعلي مبني على Fake Store API مع بحث مؤجل (Debounced)، وترتيب حسب السعر، وعرض شبكة وقائمة، وسلة محفوظة.",
      project1Action: "افتح المتجر",
      comingSoonBadge: "قريباً",
      unavailableTooltip: "غير متاح",
      project2Title: "CloudPulse للقياس عن بُعد",
      project2Desc:
        "مراقبة زمن استجابة واجهات البرمجة وسجل الحوادث الفوري لفرق الهندسة الموزعة.",
      project3Title: "LedgerFlow للفوترة",
      project3Desc:
        "حزمة برمجية للفوترة متعددة العملات والقياس حسب الاستخدام لشركات البرمجيات.",
      contactEyebrow: "تواصل معنا",
      contactTitle: "لنبني منتجًا يعتمد عليه",
      contactSubtitle:
        "شاركنا أهداف مشروعك البرمجي وسيتواصل معك قادة الهندسة خلال يوم عمل واحد.",
      contactEmailLabel: "البريد الإلكتروني",
      contactLocationLabel: "المقر",
      contactLocationValue: "عمّان والعمل عن بُعد عالميًا",
      contactHoursLabel: "ساعات العمل",
      contactHoursValue: "الأحد – الخميس، 9:00 صباحًا – 6:00 مساءً",
      formNameLabel: "الاسم الكامل",
      formNamePlaceholder: "ليلى حسن",
      formEmailLabel: "البريد الإلكتروني للعمل",
      formEmailPlaceholder: "layla@company.com",
      formMessageLabel: "ملخص المشروع",
      formMessagePlaceholder: "أخبرنا عن الجدول الزمني وأهداف المشروع...",
      formSubmit: "إرسال الرسالة",
      formSuccess: "شكرًا لك! تم استلام رسالتك من قبل فريق الاستوديو بنجاح."
    }
  };

  function initHeadroomHeader() {
    const header = document.getElementById("site-header");
    const nav = document.getElementById("primary-nav");
    if (!header) return;

    let lastScrollY = window.scrollY;
    let ticking = false;

    function updateHeader() {
      const currentY = window.scrollY;
      const isNavOpen = nav && nav.classList.contains("is-open");

      if (currentY <= 16 || isNavOpen || header.contains(document.activeElement)) {
        header.classList.remove("site-header--hidden");
      } else if (currentY > lastScrollY + 6 && currentY > 80) {
        header.classList.add("site-header--hidden");
      } else if (currentY < lastScrollY - 6) {
        header.classList.remove("site-header--hidden");
      }

      lastScrollY = currentY;
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateHeader);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  function initScrollReveal() {
    const sections = document.querySelectorAll(".reveal-section");
    if (!sections.length) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Default is visible (CSS). Only opt-in to hide+animate when safe.
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
      if (inView) {
        section.classList.add("is-visible");
      } else {
        section.classList.add("will-reveal");
        observer.observe(section);
      }
    });
  }

  function initDisabledProjectCards() {
    const cards = document.querySelectorAll("[data-disabled-project]");
    if (!cards.length) return;

    function closeAll(except) {
      cards.forEach((card) => {
        if (card !== except) {
          card.classList.remove("is-tooltip-open");
        }
      });
    }

    cards.forEach((card) => {
      card.addEventListener("click", (event) => {
        event.preventDefault();
        const willOpen = !card.classList.contains("is-tooltip-open");
        closeAll(card);
        card.classList.toggle("is-tooltip-open", willOpen);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          closeAll(card);
          card.classList.toggle("is-tooltip-open");
        } else if (event.key === "Escape") {
          card.classList.remove("is-tooltip-open");
        }
      });

      card.addEventListener("blur", () => {
        card.classList.remove("is-tooltip-open");
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-disabled-project]")) {
        closeAll(null);
      }
    });
  }

  function applyLandingTranslations(lang) {
    window.BaraTechShared.applyPageLanguage(lang, LANDING_TRANSLATIONS);
    const dict = LANDING_TRANSLATIONS[lang === "ar" ? "ar" : "en"];
    document.querySelectorAll("[data-i18n-alt]").forEach((img) => {
      const key = img.getAttribute("data-i18n-alt");
      if (key && dict[key]) {
        img.setAttribute("alt", dict[key]);
      }
    });
  }

  function initLanguageToggle() {
    const savedLang = window.BaraTechShared.getSavedLang();
    applyLandingTranslations(savedLang);

    const langBtn = document.getElementById("lang-toggle");
    if (!langBtn) return;

    langBtn.addEventListener("click", () => {
      const nextLang = document.documentElement.lang === "ar" ? "en" : "ar";
      applyLandingTranslations(nextLang);
    });
  }

  function initContactForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("contact-form-status");
    if (!form || !status) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const lang = document.documentElement.lang === "ar" ? "ar" : "en";
      status.textContent = LANDING_TRANSLATIONS[lang].formSuccess;
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeadroomHeader();
    initScrollReveal();
    initDisabledProjectCards();
    initLanguageToggle();
    initContactForm();
  });
})();
