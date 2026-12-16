/* ==========================================================================
   Nuvra Studio — Legal Page Interactions
   Hash-synced accessible tabs (mouse + keyboard) and bilingual LTR/RTL toggle.
   ========================================================================== */

(function () {
  "use strict";

  const LEGAL_TRANSLATIONS = {
    en: {
      skipToContent: "Skip to main content",
      langToggleAria: "Switch language to Arabic",
      legalEyebrow: "Documentation",
      legalTitle: "Legal Information",
      legalSubtitle:
        "Review how Nuvra Studio protects your browser data and the terms governing our software services and demo storefront.",
      tabPrivacy: "Privacy Policy",
      tabTerms: "Terms and Conditions",
      privacyHeading: "Privacy Policy",
      termsHeading: "Terms and Conditions",
      legalUpdated: "Last updated: December 2026",
      privacy1Title: "1. Information We Collect",
      privacy1Body:
        "Nuvra Studio operates static client-side pages without user accounts or server-side tracking cookies. Any inquiry details entered in our contact form remain in your browser session unless you directly email our studio.",
      privacy2Title: "2. Local Storage & Preferences",
      privacy2Body:
        "We store your selected color theme (light or dark), preferred interface language (English or Arabic), E-Store layout mode, and shopping cart items locally in your browser via localStorage so your preferences persist across visits.",
      privacy3Title: "3. Third-Party API Requests",
      privacy3Body:
        "Our E-Store page fetches public product catalog and category data directly from Fake Store API (fakestoreapi.com). No personal user profile or payment data is transmitted to external services.",
      privacy4Title: "4. Your Choices & Data Control",
      privacy4Body:
        "You may clear your saved theme, language, or cart data at any time through your browser settings or by using the Clear Cart control inside the E-Store cart dialog.",
      terms1Title: "1. Acceptance of Terms",
      terms1Body:
        "By accessing the Nuvra Studio website and interactive E-Store demonstration, you agree to comply with these Terms and Conditions and applicable web standards.",
      terms2Title: "2. Demonstration Storefront Scope",
      terms2Body:
        "Products, pricing, and descriptions displayed in the E-Store are retrieved from the public Fake Store API for demonstration purposes only. No real purchases, order fulfillment, or financial transactions take place on this site.",
      terms3Title: "3. Intellectual Property",
      terms3Body:
        "All custom brand copy, layout designs, and client-side source code authored by Nuvra Studio remain the property of their respective creators unless explicitly licensed under an open-source repository notice.",
      terms4Title: "4. Service Availability & Updates",
      terms4Body:
        "Upcoming studio products marked as Coming Soon are under active development and may change prior to release. We reserve the right to update these terms as our platform evolves."
    },
    ar: {
      skipToContent: "تخطي إلى المحتوى الرئيسي",
      langToggleAria: "التبديل إلى اللغة الإنجليزية",
      legalEyebrow: "الوثائق القانونية",
      legalTitle: "المعلومات القانونية",
      legalSubtitle:
        "تعرّف على كيفية حماية ستوديو نوفرا لبيانات متصفحك والشروط التي تحكم خدماتنا البرمجية والمتجر التجريبي.",
      tabPrivacy: "سياسة الخصوصية",
      tabTerms: "الشروط والأحكام",
      privacyHeading: "سياسة الخصوصية",
      termsHeading: "الشروط والأحكام",
      legalUpdated: "آخر تحديث: ديسمبر 2026",
      privacy1Title: "1. المعلومات التي نجمعها",
      privacy1Body:
        "يعمل موقع ستوديو نوفرا كصفحات ثابتة على جانب العميل دون حسابات مستخدمين أو ملفات تعريف ارتباط للتتبع. أي بيانات تُدخل في نموذج التواصل تبقى ضمن جلستك ما لم تراسلنا عبر البريد مباشرة.",
      privacy2Title: "2. التخزين المحلي والتفضيلات",
      privacy2Body:
        "نحفظ المظهر المختار (فاتح أو داكن)، ولغة الواجهة (العربية أو الإنجليزية)، ونمط عرض المتجر، وعناصر سلة التسوق محليًا في متصفحك عبر localStorage لضمان استمرار تفضيلاتك.",
      privacy3Title: "3. طلبات واجهات البرمجة الخارجية",
      privacy3Body:
        "تجلب صفحة المتجر بيانات المنتجات والتصنيفات العامة مباشرة من Fake Store API ‏(fakestoreapi.com). لا يتم إرسال أي ملف شخصي أو بيانات دفع إلى أي طرف ثالث.",
      privacy4Title: "4. خياراتك والتحكم بالبيانات",
      privacy4Body:
        "يمكنك مسح بيانات المظهر أو اللغة أو السلة المحفوظة في أي وقت عبر إعدادات المتصفح أو باستخدام زر مسح السلة داخل نافذة السلة في المتجر.",
      terms1Title: "1. قبول الشروط",
      terms1Body:
        "بدخولك إلى موقع ستوديو نوفرا والمتجر الإلكتروني التفاعلي، فإنك توافق على الالتزام بهذه الشروط والأحكام ومعايير الويب المعمول بها.",
      terms2Title: "2. نطاق المتجر التجريبي",
      terms2Body:
        "المنتجات والأسعار والأوصاف المعروضة في المتجر مستمدة من واجهة Fake Store API العامة لأغراض العرض والتجربة فقط. لا تتم أي عمليات شراء فعلية أو دفع مالي عبر هذا الموقع.",
      terms3Title: "3. الملكية الفكرية",
      terms3Body:
        "تظل جميع النصوص التعريفية وتصاميم الواجهات والشيفرة البرمجية الخاصة بستوديو نوفرا مملوكة لمطوريها ما لم يُنص صراحةً على ترخيص مفتوح المصدر.",
      terms4Title: "4. توفر الخدمات والتحديثات",
      terms4Body:
        "المنتجات القادمة الموسومة بعبارة قريباً لا تزال قيد التطوير النشط وقد تتغير قبل الإطلاق. نحتفظ بالحق في تحديث هذه الشروط مع تطور المنصة."
    }
  };

  function getTabFromHash() {
    const hash = window.location.hash.replace("#", "").toLowerCase();
    return hash === "terms" ? "terms" : "privacy";
  }

  function initTabs() {
    const tabs = Array.from(document.querySelectorAll("[role='tab']"));
    const panels = Array.from(document.querySelectorAll("[role='tabpanel']"));
    if (!tabs.length || !panels.length) return;

    function activateTab(tabName, options) {
      const opts = options || {};
      const targetName = tabName === "terms" ? "terms" : "privacy";

      tabs.forEach((tab) => {
        const isActive = tab.dataset.tab === targetName;
        tab.setAttribute("aria-selected", String(isActive));
        tab.setAttribute("tabindex", isActive ? "0" : "-1");
        if (isActive && opts.focusTab) {
          tab.focus();
        }
      });

      panels.forEach((panel) => {
        const isTarget = panel.id === "panel-" + targetName;
        panel.hidden = !isTarget;
      });

      if (opts.updateHash && window.location.hash !== "#" + targetName) {
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", "#" + targetName);
        } else {
          window.location.hash = targetName;
        }
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        activateTab(tab.dataset.tab, { updateHash: true });
      });

      tab.addEventListener("keydown", (event) => {
        const isRtl = document.documentElement.dir === "rtl";
        const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
        const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";

        let targetIndex = null;
        if (event.key === nextKey) {
          targetIndex = (index + 1) % tabs.length;
        } else if (event.key === prevKey) {
          targetIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          targetIndex = 0;
        } else if (event.key === "End") {
          targetIndex = tabs.length - 1;
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activateTab(tab.dataset.tab, { updateHash: true });
          return;
        }

        if (targetIndex !== null) {
          event.preventDefault();
          activateTab(tabs[targetIndex].dataset.tab, {
            focusTab: true,
            updateHash: true
          });
        }
      });
    });

    // Activate initial tab based on URL hash (#privacy or #terms)
    activateTab(getTabFromHash(), { updateHash: false });

    // Handle footer or header hash links even when already on legal.html
    window.addEventListener("hashchange", () => {
      activateTab(getTabFromHash(), { updateHash: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initLanguageToggle() {
    const savedLang = window.NuvraShared.getSavedLang();
    window.NuvraShared.applyPageLanguage(savedLang, LEGAL_TRANSLATIONS);

    const langBtn = document.getElementById("lang-toggle");
    if (!langBtn) return;

    langBtn.addEventListener("click", () => {
      const nextLang = document.documentElement.lang === "ar" ? "en" : "ar";
      window.NuvraShared.applyPageLanguage(nextLang, LEGAL_TRANSLATIONS);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTabs();
    initLanguageToggle();
  });
})();
