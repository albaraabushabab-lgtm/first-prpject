/* ==========================================================================
   Bara Tech — E-Store Logic (Fake Store API)
   Safe DOM construction, debounced search, filter -> search -> sort -> paginate
   pipeline, grid/list single-class toggle, <dialog> modals, persistent cart.
   ========================================================================== */

(function () {
  "use strict";

  const API_BASE = "https://fakestoreapi.com";
  const PRODUCTS_URL = API_BASE + "/products";
  const CATEGORIES_URL = API_BASE + "/products/categories";
  const PAGE_SIZE = 8;
  const SEARCH_DEBOUNCE_MS = 300;
  const CART_STORAGE_KEY = "bara-tech-store-cart";
  const VIEW_STORAGE_KEY = "bara-tech-store-view";

  const STORE_I18N = {
    en: {
      removeConfirm: "Remove this item from your cart?",
      removeConfirmNamed: "Remove \"{name}\" from your cart?",
      confirmRemoveTitle: "Remove item?",
      confirmRemove: "Remove",
      confirmCancel: "Cancel",
      confirmCloseAria: "Close confirmation dialog",
      confirmRemoveMessage: "This item will be removed from your shopping cart.",
      storeBadge: "Live API Catalog",
      storeTitle: "Bara Tech E-Store",
      storeSubtitle: "Browse real catalog items fetched from Fake Store API with debounced search, category filters, price sorting, and a persistent shopping cart.",
      searchLabel: "Search products by title",
      searchPlaceholder: "Search products...",
      sortLabel: "Sort:",
      sortFeatured: "Featured",
      sortAsc: "Price: Low to High",
      sortDesc: "Price: High to Low",
      gridLabel: "Grid",
      listLabel: "List",
      loadingProducts: "Loading products...",
      cartLabel: "Cart",
      cartOpenAria: "Open shopping cart",
      cartCloseAria: "Close shopping cart",
      cartTitle: "Shopping Cart",
      cartEmpty: "Your cart is empty.",
      cartTotalLabel: "Total:",
      cartClear: "Clear cart",
      filterByCategory: "Filter by category",
      catalogAria: "Product catalog",
      allProducts: "All products",
      resultsShowing: "Showing {count} of {total} products",
      resultsNone: "No products found.",
      errorTitle: "Unable to load products",
      errorBody: "The product request failed. Please check your connection and try again.",
      retry: "Try again",
      addToCart: "Add to cart",
      inCart: "In cart",
      remove: "Remove",
      qty: "Qty",
      viewDetails: "View details",
      close: "Close",
      noDescription: "No description available."
    },
    ar: {
      removeConfirm: "هل تريد إزالة هذا العنصر من السلة؟",
      removeConfirmNamed: "هل تريد إزالة \"{name}\" من السلة؟",
      confirmRemoveTitle: "إزالة المنتج؟",
      confirmRemove: "إزالة",
      confirmCancel: "إلغاء",
      confirmCloseAria: "إغلاق نافذة التأكيد",
      confirmRemoveMessage: "سيتم إزالة هذا المنتج من سلة التسوق.",
      storeBadge: "كتالوج مباشر من API",
      storeTitle: "متجر Bara Tech",
      storeSubtitle: "تصفح منتجات حقيقية من Fake Store API مع بحث مؤجل، وتصنيف حسب الفئة، وترتيب حسب السعر، وسلة تسوق محفوظة.",
      searchLabel: "ابحث عن المنتجات بالاسم",
      searchPlaceholder: "ابحث عن منتج...",
      sortLabel: "الترتيب:",
      sortFeatured: "الأبرز",
      sortAsc: "السعر: من الأقل للأعلى",
      sortDesc: "السعر: من الأعلى للأقل",
      gridLabel: "شبكة",
      listLabel: "قائمة",
      loadingProducts: "جارٍ تحميل المنتجات...",
      cartLabel: "السلة",
      cartOpenAria: "فتح سلة التسوق",
      cartCloseAria: "إغلاق سلة التسوق",
      cartTitle: "سلة التسوق",
      cartEmpty: "سلة التسوق فارغة.",
      cartTotalLabel: "الإجمالي:",
      cartClear: "إفراغ السلة",
      filterByCategory: "تصفية حسب الفئة",
      catalogAria: "كتالوج المنتجات",
      allProducts: "كل المنتجات",
      resultsShowing: "عرض {count} من أصل {total} منتج",
      resultsNone: "لم يتم العثور على منتجات.",
      errorTitle: "تعذر تحميل المنتجات",
      errorBody: "فشل طلب المنتجات. يرجى التحقق من الاتصال ثم المحاولة مرة أخرى.",
      retry: "إعادة المحاولة",
      addToCart: "أضف إلى السلة",
      inCart: "في السلة",
      remove: "إزالة",
      qty: "الكمية",
      viewDetails: "عرض التفاصيل",
      close: "إغلاق",
      noDescription: "لا يوجد وصف متاح."
    }
  };

  function getLang() {
    return window.BaraTechShared && window.BaraTechShared.getSavedLang() === "ar" ? "ar" : "en";
  }

  function t(key, vars) {
    const dict = STORE_I18N[getLang()] || STORE_I18N.en;
    let out = (dict && Object.prototype.hasOwnProperty.call(dict, key)) ? dict[key] : (STORE_I18N.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach((k) => { out = out.replace("{" + k + "}", String(vars[k])); });
    }
    return out;
  }
  const state = {
    products: [],
    categories: [],
    selectedCategory: "all",
    searchQuery: "",
    sortOrder: "default",
    currentPage: 1,
    viewMode: "grid",
    cart: [],
    isLoading: true,
    hasError: false
  };

  const els = {};
  const modalReturnFocus = new WeakMap();

  function formatPrice(amount) {
    return "$" + Number(amount).toFixed(2);
  }

  function createEl(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function debounce(fn, delayMs) {
    let timerId = null;
    return function debounced() {
      const args = arguments;
      const ctx = this;
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => fn.apply(ctx, args), delayMs);
    };
  }

  /* ------------------------------------------------------------------------
     Storage: Cart & View Mode
     ------------------------------------------------------------------------ */

  function loadCartFromStorage() {
    const raw = window.BaraTechShared.getStorageItem(CART_STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCartToStorage() {
    window.BaraTechShared.setStorageItem(
      CART_STORAGE_KEY,
      JSON.stringify(state.cart)
    );
  }

  function loadViewModeFromStorage() {
    const saved = window.BaraTechShared.getStorageItem(VIEW_STORAGE_KEY);
    return saved === "list" ? "list" : "grid";
  }

  function applyViewMode(mode, persist) {
    state.viewMode = mode === "list" ? "list" : "grid";
    const isList = state.viewMode === "list";

    els.productsContainer.classList.toggle("is-list-view", isList);
    els.gridViewBtn.setAttribute("aria-pressed", String(!isList));
    els.listViewBtn.setAttribute("aria-pressed", String(isList));

    if (persist) {
      window.BaraTechShared.setStorageItem(VIEW_STORAGE_KEY, state.viewMode);
      console.info("[store] view mode =", state.viewMode);
    }
  }

  /* ------------------------------------------------------------------------
     Modal Helpers (<dialog> with showModal, backdrop close, focus restore)
     ------------------------------------------------------------------------ */

  function openDialog(dialogEl, triggerEl) {
    if (!dialogEl || dialogEl.open) return;
    if (triggerEl instanceof HTMLElement) {
      modalReturnFocus.set(dialogEl, triggerEl);
    }
    document.body.classList.add("modal-open");
    dialogEl.showModal();
  }

  function setupDialog(dialogEl, closeBtn) {
    if (!dialogEl) return;

    if (closeBtn) {
      closeBtn.addEventListener("click", () => dialogEl.close());
    }

    // Close when clicking the backdrop (outside the dialog's inner box)
    dialogEl.addEventListener("click", (event) => {
      if (event.target === dialogEl) {
        dialogEl.close();
      }
    });

    dialogEl.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]")) {
        document.body.classList.remove("modal-open");
      }
      const returnTarget = modalReturnFocus.get(dialogEl);
      if (returnTarget && document.contains(returnTarget)) {
        returnTarget.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Loading Skeletons, Error State, Empty State
     ------------------------------------------------------------------------ */

  function renderCategorySkeletons() {
    els.categoryBar.replaceChildren();
    for (let i = 0; i < 5; i += 1) {
      els.categoryBar.appendChild(
        createEl("div", "skeleton-shimmer skeleton-pill")
      );
    }
  }

  function renderProductSkeletons() {
    els.productsContainer.replaceChildren();
    els.stateRegion.replaceChildren();
    els.pagination.hidden = true;
    els.resultsSummary.textContent = t("loadingProducts");

    for (let i = 0; i < PAGE_SIZE; i += 1) {
      const card = createEl("div", "skeleton-card");
      card.setAttribute("aria-hidden", "true");
      card.appendChild(createEl("div", "skeleton-shimmer skeleton-media"));

      const body = createEl("div", "skeleton-body");
      body.appendChild(createEl("div", "skeleton-shimmer skeleton-line skeleton-line--short"));
      body.appendChild(createEl("div", "skeleton-shimmer skeleton-line skeleton-line--title"));
      body.appendChild(createEl("div", "skeleton-shimmer skeleton-line"));

      const footer = createEl("div", "skeleton-footer");
      footer.appendChild(createEl("div", "skeleton-shimmer skeleton-price"));
      footer.appendChild(createEl("div", "skeleton-shimmer skeleton-btn"));

      body.appendChild(footer);
      card.appendChild(body);
      els.productsContainer.appendChild(card);
    }
  }

  function renderErrorState() {
    els.productsContainer.replaceChildren();
    els.categoryBar.replaceChildren();
    els.pagination.hidden = true;
    els.resultsSummary.textContent = t("errorTitle");

    const panel = createEl("div", "state-panel");
    panel.appendChild(createEl("h2", "state-panel-title", t("errorTitle")));
    panel.appendChild(
      createEl(
        "p",
        "state-panel-text",
        t("errorBody")
      )
    );

    const retryBtn = createEl("button", "btn btn-primary", t("retry"));
    retryBtn.type = "button";
    retryBtn.addEventListener("click", () => {
      console.info("[store] retrying API fetch");
      fetchCatalog();
    });

    panel.appendChild(retryBtn);
    els.stateRegion.replaceChildren(panel);
  }

  function renderEmptyState() {
    els.productsContainer.replaceChildren();
    els.pagination.hidden = true;

    const trimmed = state.searchQuery.trim();
    const titleText = trimmed
      ? (getLang()==='ar' ? ('لا توجد نتائج لـ "' + trimmed + '"') : ('No products match "' + trimmed + '"'))
      : t("resultsNone");

    const panel = createEl("div", "state-panel");
    panel.appendChild(createEl("h2", "state-panel-title", titleText));
    panel.appendChild(
      createEl(
        "p",
        "state-panel-text",
        (getLang()==="ar"?"جرّب مسح البحث أو اختيار فئة أخرى.":"Try clearing your search query or switching back to all categories.")
      )
    );

    const clearBtn = createEl("button", "btn btn-primary", getLang()==="ar"?"مسح الفلاتر":"Clear filters");
    clearBtn.type = "button";
    clearBtn.addEventListener("click", resetFilters);

    panel.appendChild(clearBtn);
    els.stateRegion.replaceChildren(panel);
  }

  function resetFilters() {
    state.selectedCategory = "all";
    state.searchQuery = "";
    state.sortOrder = "default";
    state.currentPage = 1;

    els.searchInput.value = "";
    els.sortSelect.value = "default";
    renderCategoryPills();
    renderCatalog();
    console.info("[filter] cleared all filters");
  }

  /* ------------------------------------------------------------------------
     Pipeline: Filter -> Search -> Sort -> Paginate
     ------------------------------------------------------------------------ */

  function getProcessedProducts() {
    // 1. Filter by category
    let result =
      state.selectedCategory === "all"
        ? state.products.slice()
        : state.products.filter(
            (item) => item.category === state.selectedCategory
          );

    // 2. Search in product titles
    const query = state.searchQuery.trim().toLowerCase();
    if (query) {
      result = result.filter((item) =>
        item.title.toLowerCase().includes(query)
      );
    }

    // 3. Sort by price
    if (state.sortOrder === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (state.sortOrder === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }

  function renderCategoryPills() {
    els.categoryBar.replaceChildren();
    const allOptions = ["all"].concat(state.categories);

    allOptions.forEach((category) => {
      const label = category === "all" ? "All" : category;
      const btn = createEl("button", "category-pill", label);
      btn.type = "button";
      btn.setAttribute(
        "aria-pressed",
        String(state.selectedCategory === category)
      );

      btn.addEventListener("click", () => {
        if (state.selectedCategory === category) return;
        state.selectedCategory = category;
        state.currentPage = 1;
        console.info("[filter] category =", category);
        renderCategoryPills();
        renderCatalog();
      });

      els.categoryBar.appendChild(btn);
    });
  }

  function triggerAddToCartFeedback(buttonEl) {
    if (!buttonEl || buttonEl.dataset.busy === "true") return;
    buttonEl.dataset.busy = "true";
    buttonEl.disabled = true;
    buttonEl.textContent = "Adding...";

    window.setTimeout(() => {
      buttonEl.textContent = getLang()==="ar" ? "تمت الإضافة ✓" : "Added ✓";
      buttonEl.classList.add("btn-added-pop");
      buttonEl.disabled = false;

      window.setTimeout(() => {
        buttonEl.classList.remove("btn-added-pop");
        buttonEl.textContent = t("addToCart");
        delete buttonEl.dataset.busy;
      }, 950);
    }, 180);
  }

  function animateFlyToCart(sourceImgEl) {
    if (
      !sourceImgEl ||
      !els.cartTrigger ||
      typeof Element.prototype.animate !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const sourceRect = sourceImgEl.getBoundingClientRect();
    const targetRect = els.cartTrigger.getBoundingClientRect();
    if (!sourceRect.width || !sourceRect.height || !targetRect.width) {
      return;
    }

    const ghost = document.createElement("img");
    ghost.src = sourceImgEl.src;
    ghost.alt = "";
    ghost.setAttribute("aria-hidden", "true");
    ghost.className = "fly-to-cart-ghost";
    ghost.style.left = sourceRect.left + "px";
    ghost.style.top = sourceRect.top + "px";
    ghost.style.width = sourceRect.width + "px";
    ghost.style.height = sourceRect.height + "px";

    const host =
      els.productDialog && els.productDialog.open
        ? els.productDialog
        : document.body;
    host.appendChild(ghost);

    const endSize = 28;
    const dx =
      targetRect.left +
      targetRect.width / 2 -
      (sourceRect.left + sourceRect.width / 2);
    const dy =
      targetRect.top +
      targetRect.height / 2 -
      (sourceRect.top + sourceRect.height / 2);
    const scaleEnd = endSize / Math.max(sourceRect.width, sourceRect.height);

    const anim = ghost.animate(
      [
        {
          transform: "translate(0px, 0px) scale(1)",
          opacity: 0.95
        },
        {
          transform:
            "translate(" +
            dx * 0.55 +
            "px, " +
            (dy * 0.55 - 40) +
            "px) scale(0.55)",
          opacity: 0.9,
          offset: 0.55
        },
        {
          transform:
            "translate(" + dx + "px, " + dy + "px) scale(" + scaleEnd + ")",
          opacity: 0.15
        }
      ],
      {
        duration: 500,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      }
    );

    const cleanup = () => {
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
    };
    anim.addEventListener("finish", cleanup);
    anim.addEventListener("cancel", cleanup);
  }

  let toastTimerId = null;

  function showCartToast(productTitle) {
    if (!els.cartToast) {
      const toast = createEl("div", "cart-toast");
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
      els.cartToast = toast;
    }

    els.cartToast.textContent = (getLang()==="ar" ? "تمت الإضافة إلى السلة: " : "Added to cart: ") + productTitle;
    els.cartToast.classList.add("is-visible");

    window.clearTimeout(toastTimerId);
    toastTimerId = window.setTimeout(() => {
      els.cartToast.classList.remove("is-visible");
    }, 2200);
  }

  function buildProductCard(product) {
    const card = createEl("article", "product-card");

    const mediaBtn = createEl("button", "product-media-btn");
    mediaBtn.type = "button";
    mediaBtn.setAttribute("aria-label", (getLang()==="ar"?"عرض تفاصيل ":"View details for ") + product.title);
    const img = createEl("img", "product-image");
    img.src = product.image;
    img.alt = product.title;
    img.loading = "lazy";
    mediaBtn.appendChild(img);
    mediaBtn.addEventListener("click", () => openProductModal(product, mediaBtn));

    const body = createEl("div", "product-body");
    body.appendChild(createEl("span", "product-category", product.category));

    const titleBtn = createEl("button", "product-title-btn");
    titleBtn.type = "button";
    titleBtn.appendChild(createEl("h2", "product-title", product.title));
    titleBtn.addEventListener("click", () => openProductModal(product, titleBtn));
    body.appendChild(titleBtn);

    body.appendChild(
      createEl("p", "product-description", product.description)
    );

    const footer = createEl("div", "product-footer");
    footer.appendChild(
      createEl("span", "product-price", formatPrice(product.price))
    );

    const actions = createEl("div", "product-actions");
    const addBtn = createEl("button", "btn btn-primary btn-sm", t("addToCart"));
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      addToCart(product, img);
      triggerAddToCartFeedback(addBtn);
    });
    actions.appendChild(addBtn);
    footer.appendChild(actions);

    body.appendChild(footer);
    card.appendChild(mediaBtn);
    card.appendChild(body);
    return card;
  }

  function renderPagination(totalItems, totalPages) {
    if (totalItems <= PAGE_SIZE) {
      els.pagination.hidden = true;
      return;
    }

    els.pagination.hidden = false;
    els.prevPageBtn.disabled = state.currentPage <= 1;
    els.nextPageBtn.disabled = state.currentPage >= totalPages;

    els.pageNumbers.replaceChildren();
    for (let page = 1; page <= totalPages; page += 1) {
      const pageBtn = createEl("button", "page-btn", String(page));
      pageBtn.type = "button";
      if (page === state.currentPage) {
        pageBtn.setAttribute("aria-current", "page");
      }
      pageBtn.addEventListener("click", () => {
        if (state.currentPage === page) return;
        state.currentPage = page;
        renderCatalog();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      els.pageNumbers.appendChild(pageBtn);
    }
  }

  function renderCatalog() {
    if (state.isLoading) {
      renderProductSkeletons();
      return;
    }
    if (state.hasError) {
      renderErrorState();
      return;
    }

    const processed = getProcessedProducts();
    const totalItems = processed.length;

    if (totalItems === 0) {
      els.resultsSummary.textContent = t("resultsNone");
      renderEmptyState();
      return;
    }

    // 4. Paginate (8 items per page)
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    if (state.currentPage > totalPages) {
      state.currentPage = totalPages;
    }

    const startIndex = (state.currentPage - 1) * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, totalItems);
    const pageItems = processed.slice(startIndex, endIndex);

    els.stateRegion.replaceChildren();
    els.resultsSummary.textContent = t("resultsShowing", {count: (startIndex + 1) + "-" + endIndex, total: totalItems});
const fragment = document.createDocumentFragment();
    pageItems.forEach((product) => {
      fragment.appendChild(buildProductCard(product));
    });
    els.productsContainer.replaceChildren(fragment);

    renderPagination(totalItems, totalPages);
  }

  /* ------------------------------------------------------------------------
     Product Details Modal
     ------------------------------------------------------------------------ */

  function openProductModal(product, triggerEl) {
    els.productDialogTitle.textContent = "Product Details";

    const grid = createEl("div", "product-modal-grid");
    const stage = createEl("div", "product-modal-stage");
    const img = createEl("img", "product-modal-img");
    img.src = product.image;
    img.alt = product.title;
    stage.appendChild(img);

    const info = createEl("div", "product-modal-info");
    info.appendChild(createEl("span", "product-category", product.category));
    info.appendChild(createEl("h3", "card-title", product.title));
    info.appendChild(
      createEl("p", "product-modal-price", formatPrice(product.price))
    );
    info.appendChild(createEl("p", "product-modal-desc", product.description));

    const addBtn = createEl("button", "btn btn-primary", t("addToCart"));
    addBtn.type = "button";
    addBtn.addEventListener("click", () => {
      addToCart(product, img);
      triggerAddToCartFeedback(addBtn);
    });
    info.appendChild(addBtn);

    grid.appendChild(stage);
    grid.appendChild(info);
    els.productDialogBody.replaceChildren(grid);

    openDialog(els.productDialog, triggerEl);
  }

  /* ------------------------------------------------------------------------
     Cart State & Cart Modal
     ------------------------------------------------------------------------ */

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function getCartTotal() {
    return state.cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }

  function updateCartBadge(animate) {
    const count = getCartCount();
    els.cartCount.textContent = String(count);

    if (animate) {
      els.cartCount.classList.remove("is-bouncing");
      els.cartTrigger.classList.remove("is-cart-pulsing");
      void els.cartCount.offsetWidth;
      els.cartCount.classList.add("is-bouncing");
      els.cartTrigger.classList.add("is-cart-pulsing");
    }
  }

  function addToCart(product, sourceImgEl) {
    const existing = state.cart.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1
      });
    }

    saveCartToStorage();
    animateFlyToCart(sourceImgEl);
    updateCartBadge(true);
    showCartToast(product.title);
    console.info("[cart] added product", product.id);

    if (els.cartDialog.open) {
      renderCartModal();
    }
  }

  function updateCartItemQuantity(productId, delta) {
    const index = state.cart.findIndex((item) => item.id === productId);
    if (index === -1) return;

    const nextQty = state.cart[index].quantity + delta;
    if (nextQty <= 0) {
      // Removing via the minus button should also ask for confirmation.
      removeFromCart(productId);
      return;
    }

    state.cart[index].quantity = nextQty;
    console.info("[cart] updated product", productId, "qty =", state.cart[index].quantity);

    saveCartToStorage();
    updateCartBadge(false);
    renderCartModal();
  }

  function askConfirmRemove(item) {
    const dialog = els.confirmDialog;
    const messageEl = els.confirmDialogMessage;
    const itemEl = els.confirmDialogItem;
    const okBtn = els.confirmRemoveBtn;
    const cancelBtn = els.confirmCancelBtn;
    const closeBtn = els.closeConfirmDialog;

    // Fallback if dialog markup is missing
    if (!dialog || !okBtn || !cancelBtn) {
      const fallback = item && item.title ? t("removeConfirmNamed", { name: item.title }) : t("removeConfirm");
      return Promise.resolve(window.confirm(fallback));
    }

    const title = item && item.title ? item.title : "";
    if (messageEl) messageEl.textContent = t("confirmRemoveMessage");
    if (itemEl) {
      itemEl.textContent = title;
      itemEl.hidden = !title;
    }

    if (dialog.open) {
      try { dialog.close("replace"); } catch { dialog.close(); }
    }

    return new Promise((resolve) => {
      let settled = false;
      const cleanup = (result) => {
        if (settled) return;
        settled = true;
        okBtn.removeEventListener("click", onOk);
        cancelBtn.removeEventListener("click", onCancel);
        if (closeBtn) closeBtn.removeEventListener("click", onCancel);
        dialog.removeEventListener("cancel", onCancel);
        dialog.removeEventListener("close", onClose);
        resolve(result);
      };
      const onOk = (e) => { e.preventDefault(); cleanup(true); try { dialog.close("confirm"); } catch { dialog.close(); } };
      const onCancel = (e) => { if (e) e.preventDefault(); cleanup(false); if (dialog.open) { try { dialog.close("cancel"); } catch { dialog.close(); } } };
      const onClose = () => { cleanup(false); };

      okBtn.addEventListener("click", onOk);
      cancelBtn.addEventListener("click", onCancel);
      if (closeBtn) closeBtn.addEventListener("click", onCancel);
      dialog.addEventListener("cancel", onCancel);
      dialog.addEventListener("close", onClose);

      openDialog(dialog, okBtn);
      // Focus cancel by default to avoid accidental destructive action.
      window.requestAnimationFrame(() => { try { cancelBtn.focus(); } catch {} });
    });
  }

  async function removeFromCart(productId) {
    const item = state.cart.find((entry) => entry.id === productId);
    const confirmed = await askConfirmRemove(item);
    if (!confirmed) return;

    state.cart = state.cart.filter((entry) => entry.id !== productId);
    saveCartToStorage();
    updateCartBadge(false);
    console.info("[cart] removed product", productId);
    renderCartModal();
  }

  function renderCartModal() {
    els.cartTotalValue.textContent = formatPrice(getCartTotal());
    els.clearCartBtn.disabled = state.cart.length === 0;

    if (state.cart.length === 0) {
      const empty = createEl("div", "state-panel");
      empty.appendChild(createEl("h3", "state-panel-title", t("cartEmpty")));
      empty.appendChild(
        createEl(
          "p",
          "state-panel-text",
          getLang()==="ar" ? "أضف منتجات من المتجر لتظهر هنا." : "Add products from the storefront to see them here."
        )
      );
      els.cartDialogBody.replaceChildren(empty);
      return;
    }

    const list = createEl("ul", "cart-items");

    state.cart.forEach((item) => {
      const li = createEl("li", "cart-item");

      const imgWrap = createEl("div", "cart-item-img-wrap");
      const img = createEl("img", "cart-item-img");
      img.src = item.image;
      img.alt = item.title;
      imgWrap.appendChild(img);

      const details = createEl("div", "cart-item-details");
      details.appendChild(createEl("span", "cart-item-title", item.title));
      details.appendChild(
        createEl(
          "span",
          "cart-item-price",
          formatPrice(item.price) + " × " + item.quantity
        )
      );

      const controls = createEl("div", "cart-item-controls");

      const decBtn = createEl("button", "qty-btn", "−");
      decBtn.type = "button";
      decBtn.setAttribute("aria-label", (getLang()==="ar"?"تقليل كمية ":"Decrease quantity for ") + item.title);
      decBtn.addEventListener("click", () => updateCartItemQuantity(item.id, -1));

      const qtyVal = createEl("span", "qty-value", String(item.quantity));

      const incBtn = createEl("button", "qty-btn", "+");
      incBtn.type = "button";
      incBtn.setAttribute("aria-label", (getLang()==="ar"?"زيادة كمية ":"Increase quantity for ") + item.title);
      incBtn.addEventListener("click", () => updateCartItemQuantity(item.id, 1));

      const removeBtn = createEl("button", "cart-remove-btn", t("remove"));
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", (getLang()==="ar"?"إزالة ":"Remove ") + item.title + (getLang()==="ar"?" من السلة":" from cart"));
      removeBtn.addEventListener("click", () => removeFromCart(item.id));

      controls.appendChild(decBtn);
      controls.appendChild(qtyVal);
      controls.appendChild(incBtn);
      controls.appendChild(removeBtn);

      li.appendChild(imgWrap);
      li.appendChild(details);
      li.appendChild(controls);
      list.appendChild(li);
    });

    els.cartDialogBody.replaceChildren(list);
  }

  /* ------------------------------------------------------------------------
     API Fetch (Single Request Each for Products & Categories)
     ------------------------------------------------------------------------ */

  async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Request failed with status " + response.status);
    }
    return response.json();
  }

  async function fetchCatalog() {
    state.isLoading = true;
    state.hasError = false;
    renderCategorySkeletons();
    renderProductSkeletons();

    try {
      const [products, categories] = await Promise.all([
        fetchJson(PRODUCTS_URL),
        fetchJson(CATEGORIES_URL)
      ]);

      state.products = Array.isArray(products) ? products : [];
      state.categories = Array.isArray(categories) ? categories : [];
      state.isLoading = false;

      console.info(
        "[store] loaded",
        state.products.length,
        "products across",
        state.categories.length,
        "categories"
      );

      renderCategoryPills();
      renderCatalog();
    } catch (error) {
      state.isLoading = false;
      state.hasError = true;
      console.warn("[store] failed to fetch catalog:", error.message);
      renderErrorState();
    }
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */

  function cacheElements() {
    els.searchInput = document.getElementById("search-input");
    els.sortSelect = document.getElementById("sort-select");
    els.gridViewBtn = document.getElementById("grid-view-btn");
    els.listViewBtn = document.getElementById("list-view-btn");
    els.categoryBar = document.getElementById("category-bar");
    els.resultsSummary = document.getElementById("results-summary");
    els.stateRegion = document.getElementById("store-state-region");
    els.productsContainer = document.getElementById("products-container");
    els.pagination = document.getElementById("pagination");
    els.prevPageBtn = document.getElementById("prev-page-btn");
    els.nextPageBtn = document.getElementById("next-page-btn");
    els.pageNumbers = document.getElementById("page-numbers");

    els.productDialog = document.getElementById("product-dialog");
    els.productDialogTitle = document.getElementById("product-dialog-title");
    els.productDialogBody = document.getElementById("product-dialog-body");
    els.closeProductDialog = document.getElementById("close-product-dialog");

    els.cartTrigger = document.getElementById("cart-trigger");
    els.cartCount = document.getElementById("cart-count");
    els.cartDialog = document.getElementById("cart-dialog");
    els.cartDialogBody = document.getElementById("cart-dialog-body");
    els.cartTotalValue = document.getElementById("cart-total-value");
    els.closeCartDialog = document.getElementById("close-cart-dialog");
    els.clearCartBtn = document.getElementById("clear-cart-btn");

    els.confirmDialog = document.getElementById("confirm-dialog");
    els.confirmDialogMessage = document.getElementById("confirm-dialog-message");
    els.confirmDialogItem = document.getElementById("confirm-dialog-item");
    els.confirmRemoveBtn = document.getElementById("confirm-remove-btn");
    els.confirmCancelBtn = document.getElementById("confirm-cancel-btn");
    els.closeConfirmDialog = document.getElementById("close-confirm-dialog");
  }

  function bindEvents() {
    const runDebouncedSearch = debounce((value) => {
      state.searchQuery = value;
      state.currentPage = 1;
      console.info('[search] running for "' + value.trim() + '"');
      renderCatalog();
    }, SEARCH_DEBOUNCE_MS);

    els.searchInput.addEventListener("input", (event) => {
      runDebouncedSearch(event.target.value);
    });

    els.sortSelect.addEventListener("change", (event) => {
      state.sortOrder = event.target.value;
      state.currentPage = 1;
      console.info("[sort] order =", state.sortOrder);
      renderCatalog();
    });

    els.gridViewBtn.addEventListener("click", () => applyViewMode("grid", true));
    els.listViewBtn.addEventListener("click", () => applyViewMode("list", true));

    els.prevPageBtn.addEventListener("click", () => {
      if (state.currentPage > 1) {
        state.currentPage -= 1;
        renderCatalog();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    els.nextPageBtn.addEventListener("click", () => {
      const totalPages = Math.ceil(getProcessedProducts().length / PAGE_SIZE);
      if (state.currentPage < totalPages) {
        state.currentPage += 1;
        renderCatalog();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    setupDialog(els.productDialog, els.closeProductDialog);
    setupDialog(els.cartDialog, els.closeCartDialog);
    setupDialog(els.confirmDialog, els.closeConfirmDialog);

    els.cartTrigger.addEventListener("click", () => {
      renderCartModal();
      openDialog(els.cartDialog, els.cartTrigger);
    });

    els.clearCartBtn.addEventListener("click", () => {
      state.cart = [];
      saveCartToStorage();
      updateCartBadge(false);
      console.info("[cart] cleared");
      renderCartModal();
    });
  }

  document.addEventListener("bara:languagechange", function(){ if(window.BaraTechShared) window.BaraTechShared.applyPageLanguage(window.BaraTechShared.getSavedLang(), STORE_I18N); renderCategoryPills(); renderCatalog(); renderCartModal(); });

  document.addEventListener("DOMContentLoaded", () => {
    cacheElements();
    state.cart = loadCartFromStorage();
    updateCartBadge(false);
    applyViewMode(loadViewModeFromStorage(), false);
    bindEvents();
    fetchCatalog();
  });
})();
