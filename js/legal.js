/* ==========================================================================
   Bara Tech - Legal Page Interactions
   Hash-synced tabs and bilingual LTR/RTL toggle.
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
        "Review how Bara Tech protects your browser data and the terms governing our software services and demo storefront.",
      tabPrivacy: "Privacy Policy",
      tabTerms: "Terms & Conditions",
      privacyHeading: "Privacy Policy",
      termsHeading: "Terms and Conditions",
      legalUpdated: "Last updated: December 2026",
      privacy1Title: "1. Information We Collect",
      privacy1Body:
        "Bara Tech operates static client-side pages without user accounts or server-side tracking cookies. Any inquiry details entered in our contact form remain in your browser session unless you directly email our studio.",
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
        "By accessing the Bara Tech website and interactive E-Store demonstration, you agree to comply with these Terms and Conditions and applicable web standards.",
      terms2Title: "2. Demonstration Storefront Scope",
      terms2Body:
        "Products, pricing, and descriptions displayed in the E-Store are retrieved from the public Fake Store API for demonstration purposes only. No real purchases, order fulfillment, or financial transactions take place on this site.",
      terms3Title: "3. Intellectual Property",
      terms3Body:
        "All custom brand copy, layout designs, and client-side source code authored by Bara Tech remain the property of their respective creators unless explicitly licensed under an open-source repository notice.",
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
        "اطّلع على كيفية حماية Bara Tech لبيانات متصفحك والشروط التي تنظّم خدماتنا البرمجية والمتجر التجريبي.",
      tabPrivacy: "سياسة الخصوصية",
      tabTerms: "الشروط والأحكام",
      privacyHeading: "سياسة الخصوصية",
      termsHeading: "الشروط والأحكام",
      legalUpdated: "آخر تحديث: ديسمبر 2026",
      privacy1Title: "1. المعلومات التي نجمعها",
      privacy1Body:
        "يعمل موقع Bara Tech كصفحات ثابتة على جانب العميل دون حسابات مستخدمين أو ملفات تتبع على الخادم. أي بيانات تدخلها في نموذج التواصل تبقى داخل جلسة المتصفح ما لم تراسلنا مباشرة عبر البريد الإلكتروني.",
      privacy2Title: "2. التخزين المحلي والتفضيلات",
      privacy2Body:
        "نحفظ السمة المختارة (فاتحة أو داكنة)، ولغة الواجهة (العربية أو الإنجليزية)، ونمط عرض المتجر، وعناصر سلة التسوق محليًا في متصفحك عبر localStorage حتى تبقى تفضيلاتك محفوظة.",
      privacy3Title: "3. طلبات واجهات برمجية خارجية",
      privacy3Body:
        "تجلب صفحة المتجر بيانات المنتجات والفئات مباشرة من Fake Store API (fakestoreapi.com). لا يتم إرسال أي بيانات شخصية أو معلومات دفع إلى خدمات خارجية.",
      privacy4Title: "4. خياراتك والتحكم بالبيانات",
      privacy4Body:
        "يمكنك مسح السمة أو اللغة أو بيانات السلة في أي وقت من إعدادات المتصفح أو باستخدام زر إفراغ السلة داخل نافذة السلة.",
      terms1Title: "1. قبول الشروط",
      terms1Body:
        "بدخولك إلى موقع Bara Tech والمتجر الإلكتروني التفاعلي، فإنك توافق على الالتزام بهذه الشروط والأحكام ومعايير الويب المعمول بها.",
      terms2Title: "2. نطاق المتجر التجريبي",
      terms2Body:
        "المنتجات والأسعار والأوصاف المعروضة في المتجر مسترجعة من Fake Store API لأغراض العرض فقط. لا تتم أي عمليات شراء حقيقية أو معالجة مدفوعات على هذا الموقع.",
      terms3Title: "3. الملكية الفكرية",
      terms3Body:
        "جميع النصوص والتصاميم وأكواد الواجهة التي طورتها Bara Tech تبقى ملكًا لأصحابها ما لم يُذكر ترخيص مفتوح المصدر صراحةً.",
      terms4Title: "4. توفر الخدمة والتحديثات",
      terms4Body:
        "قد نقوم بتحديث ميزات العرض أو تعديلها أو إزالتها في أي وقت لتحسين الأداء أو الوصول أو جودة الكود. استمرار استخدامك للموقع بعد التحديثات يعني قبولك للشروط المعدّلة."
    }
  };

  function getTabFromHash() {
    const hash = (window.location.hash || "").replace("#", "").toLowerCase();
    return hash === "terms" ? "terms" : "privacy";
  }

  function initTabs() {
    const tabs = Array.from(document.querySelectorAll("[data-tab-target]"));
    const panels = Array.from(document.querySelectorAll(".legal-panel"));
    if (!tabs.length || !panels.length) return;

    function activateTab(tabName, options) {
      const opts = options || {};
      const targetName = tabName === "terms" ? "terms" : "privacy";

      tabs.forEach((tab) => {
        const isActive = tab.getAttribute("data-tab-target") === targetName;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
        tab.setAttribute("tabindex", isActive ? "0" : "-1");
      });

      panels.forEach((panel) => {
        const isTarget = panel.id === targetName;
        panel.classList.toggle("is-active", isTarget);
        panel.hidden = !isTarget;
      });

      if (opts.updateHash) {
        const nextHash = "#" + targetName;
        if (window.location.hash !== nextHash) {
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, "", nextHash);
          } else {
            window.location.hash = targetName;
          }
        }
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        activateTab(tab.getAttribute("data-tab-target"), { updateHash: true });
      });

      tab.addEventListener("keydown", (event) => {
        const isRtl = document.documentElement.dir === "rtl";
        const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
        const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";
        let targetIndex = null;
        if (event.key === nextKey) targetIndex = (index + 1) % tabs.length;
        else if (event.key === prevKey) targetIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") targetIndex = 0;
        else if (event.key === "End") targetIndex = tabs.length - 1;

        if (targetIndex !== null) {
          event.preventDefault();
          const target = tabs[targetIndex];
          activateTab(target.getAttribute("data-tab-target"), { updateHash: true });
          target.focus();
        }
      });
    });

    activateTab(getTabFromHash(), { updateHash: false });

    window.addEventListener("hashchange", () => {
      activateTab(getTabFromHash(), { updateHash: false });
    });
  }

  if (window.BaraTechShared && window.BaraTechShared.registerPageTranslations) {
    window.BaraTechShared.registerPageTranslations(LEGAL_TRANSLATIONS);
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.BaraTechShared.applyPageLanguage(window.BaraTechShared.getSavedLang(), LEGAL_TRANSLATIONS);
    initTabs();
  });
})();