/**
 * Crumbery Shared Application Logic
 * Powers both Traditional Sweets Collection (index.html) and World of Desserts (world-of-desserts.html)
 * using one shared cart, search, filter, and editable PKR pricing engine backed by localStorage.
 */
(function () {
  const pageMode = document.body.dataset.page || "traditional";
  const traditionalDesserts = window.CRUMBERY_DESSERTS || [];
  const worldDesserts = window.CRUMBERY_WORLD_DESSERTS || [];
  const glutenFreeDesserts = window.CRUMBERY_GLUTEN_FREE_DESSERTS || [];
  const allDesserts =
    window.CRUMBERY_ALL_DESSERTS || [...traditionalDesserts, ...worldDesserts, ...glutenFreeDesserts];
  const pageDesserts =
    pageMode === "world"
      ? worldDesserts
      : pageMode === "gluten-free"
      ? glutenFreeDesserts
      : traditionalDesserts;
  const storage = window.CrumberyStorage;

  const state = {
    searchQuery: "",
    activeFilter: "all",
    cart: storage.getCart(),
    customPrices: storage.getCustomPrices(),
    toastTimer: null
  };

  // DOM References
  const els = {
    grid: document.getElementById("desserts-grid"),
    emptyState: document.getElementById("empty-state"),
    resultsSummary: document.getElementById("results-summary"),
    searchInput: document.getElementById("dessert-search"),
    searchForm: document.getElementById("nav-search-form"),
    searchClear: document.getElementById("search-clear"),
    sortSelect: document.getElementById("dessert-sort"),
    filterPills: document.querySelectorAll(".filter-pill"),
    resetPricesBtn: document.getElementById("reset-prices-btn"),
    clearFiltersBtn: document.getElementById("clear-filters-btn"),
    heroGfBtn: document.getElementById("hero-gf-btn"),
    navLinks: document.querySelectorAll("[data-nav]"),
    navToggle: document.getElementById("nav-toggle"),
    navPanel: document.getElementById("nav-panel"),
    cartToggle: document.getElementById("cart-toggle"),
    footerOpenCart: document.getElementById("footer-open-cart"),
    cartCount: document.getElementById("cart-count"),
    cartDrawer: document.getElementById("cart-drawer"),
    cartBackdrop: document.getElementById("cart-backdrop"),
    cartClose: document.getElementById("cart-close"),
    cartItemsContainer: document.getElementById("cart-items-container"),
    cartDrawerSubtitle: document.getElementById("cart-drawer-subtitle"),
    cartSubtotal: document.getElementById("cart-subtotal"),
    checkoutBtn: document.getElementById("checkout-btn"),
    clearCartBtn: document.getElementById("clear-cart-btn"),
    toast: document.getElementById("toast"),
    countAll: document.getElementById("count-all"),
    currentYear: document.getElementById("current-year")
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function formatPkr(amount) {
    return `Rs ${Number(amount).toLocaleString("en-PK")}`;
  }

  // Prices are fixed catalog prices (the old per-card price editing was removed),
  // so they always match the cart, checkout and estimator
  function getPrice(dessert) {
    return dessert.defaultPricePkr;
  }

  function getDessertById(id) {
    return allDesserts.find((item) => item.id === id);
  }

  function getTotalCartCount() {
    return state.cart.reduce((sum, entry) => sum + entry.qty, 0);
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  function buildFallbackSvg(name) {
    const safeName = encodeURIComponent(name);
    return (
      "data:image/svg+xml;utf8," +
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'>` +
      `<rect width='400' height='300' fill='%234A2C1D'/>` +
      `<circle cx='200' cy='135' r='52' fill='%23C8553D'/>` +
      `<circle cx='200' cy='135' r='26' fill='%23F2C14E'/>` +
      `<text x='200' y='230' text-anchor='middle' fill='%23FDF1DF' font-family='Georgia, serif' font-size='22'>${safeName}</text>` +
      `</svg>`
    );
  }

  /* ------------------------------------------------------------------------
     Filtering & Rendering Product Cards
     ------------------------------------------------------------------------ */
  function getFilteredDesserts() {
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = pageDesserts.filter((dessert) => {
      // "cat:<category>" chips (gluten-free page) filter by the dessert's category
      if (state.activeFilter.startsWith("cat:")) {
        if (dessert.category !== state.activeFilter.slice(4)) return false;
      } else if (pageMode === "world") {
        if (state.activeFilter !== "all" && dessert.continent !== state.activeFilter) {
          return false;
        }
      } else {
        if (state.activeFilter === "vegetarian" && !dessert.isVegetarian) return false;
        if (state.activeFilter === "gluten-free" && !dessert.glutenFree) return false;
        if (state.activeFilter === "chilled" && dessert.category !== "Chilled & Creamy") return false;
      }

      if (!query) return true;
      const haystack = `${dessert.name} ${dessert.description} ${dessert.category} ${dessert.continent || ""} ${dessert.dietary}`.toLowerCase();
      return haystack.includes(query);
    });

    // Same sort options as the Menu, Cakes and Breads pages
    const mode = els.sortSelect ? els.sortSelect.value : "default";
    if (mode === "price-asc") return [...filtered].sort((a, b) => getPrice(a) - getPrice(b));
    if (mode === "price-desc") return [...filtered].sort((a, b) => getPrice(b) - getPrice(a));
    if (mode === "name-asc") return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    return filtered;
  }

  function dessertTags(dessert) {
    return [dessert.dietary, dessert.glutenFree ? "Gluten-free" : "", dessert.serving].filter(Boolean);
  }

  // Same markup and classes as the bakery cards on Menu / Cakes / Breads (js/pages.js)
  function createDessertCard(dessert) {
    const article = document.createElement("article");
    article.className = "bc-product-card dessert-product";
    article.dataset.id = dessert.id;
    article.setAttribute("aria-label", dessert.name);

    const badge = dessert.continent || dessert.category;
    const tags = dessertTags(dessert)
      .map((tag) => `<span class="bc-allergen-tag">${tag}</span>`)
      .join("");

    article.innerHTML = `
      <div class="bc-product-img-wrap">
        <img src="${dessert.image}" alt="${dessert.imageAlt}" class="bc-product-img" loading="lazy">
        <span class="bc-category-badge">${badge}</span>
      </div>
      <h3 class="bc-product-title">${dessert.name}</h3>
      <p class="bc-product-price">${formatPkr(getPrice(dessert))}</p>
      <p class="small text-muted mb-2">${dessert.description}</p>
      <div class="bc-allergen-group" aria-label="Details: ${dessertTags(dessert).join(", ")}">
        <span class="bc-allergen-label">Details:</span>
        ${tags}
      </div>
      <div class="mt-auto bc-card-actions">
        <button type="button" class="bc-details-btn" data-dessert-details="${dessert.id}" aria-label="View details for ${dessert.name}">
          Details
        </button>
        <button type="button" class="bc-add-icon" data-add-cart="${dessert.id}" aria-label="Add ${dessert.name} to cart" title="Add to cart">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M12 12v5M9.5 14.5h5"/></svg>
        </button>
      </div>
    `;

    const img = article.querySelector(".bc-product-img");
    img.addEventListener(
      "error",
      () => {
        img.src = buildFallbackSvg(dessert.name);
      },
      { once: true }
    );

    const addBtn = article.querySelector("[data-add-cart]");
    addBtn.addEventListener("click", () => addToCart(dessert.id, addBtn));
    article.querySelector("[data-dessert-details]").addEventListener("click", () => openDessertDetails(dessert));

    return article;
  }

  /* Details popup: the same information the bakery pages show in their quick view */
  let detailsDialog = null;

  function openDessertDetails(dessert) {
    if (!detailsDialog) {
      detailsDialog = document.createElement("dialog");
      detailsDialog.className = "cb-details";
      detailsDialog.setAttribute("aria-labelledby", "cbDetailsTitle");
      detailsDialog.innerHTML = `
        <button type="button" class="cb-details__close" data-close aria-label="Close details">&times;</button>
        <img class="cb-details__img" alt="">
        <div class="cb-details__body">
          <span class="bc-category-badge cb-details__badge"></span>
          <h2 id="cbDetailsTitle" class="cb-details__title"></h2>
          <p class="bc-product-price cb-details__price"></p>
          <p class="cb-details__desc"></p>
          <div class="bc-allergen-group cb-details__tags"></div>
          <button type="button" class="bc-btn-primary w-100" data-details-add>Add to Cart</button>
        </div>
      `;
      document.body.appendChild(detailsDialog);
      detailsDialog.addEventListener("click", (event) => {
        // close on the X or a click on the backdrop
        if (event.target.closest("[data-close]") || event.target === detailsDialog) detailsDialog.close();
      });
    }
    const d = detailsDialog;
    const img = d.querySelector(".cb-details__img");
    img.src = dessert.image;
    img.alt = dessert.imageAlt;
    d.querySelector(".cb-details__badge").textContent = dessert.continent || dessert.category;
    d.querySelector(".cb-details__title").textContent = dessert.name;
    d.querySelector(".cb-details__price").textContent = formatPkr(getPrice(dessert));
    d.querySelector(".cb-details__desc").textContent = dessert.description;
    d.querySelector(".cb-details__tags").innerHTML =
      '<span class="bc-allergen-label">Details:</span>' +
      dessertTags(dessert).map((tag) => `<span class="bc-allergen-tag">${tag}</span>`).join("");
    const oldAdd = d.querySelector("[data-details-add]");
    const addBtn = oldAdd.cloneNode(true); // drop the previous dessert's listener
    oldAdd.replaceWith(addBtn);
    addBtn.addEventListener("click", () => {
      addToCart(dessert.id, addBtn);
      d.close();
    });
    d.showModal();
  }

  function renderDesserts() {
    if (!els.grid) return;
    const filtered = getFilteredDesserts();
    els.grid.innerHTML = "";

    if (filtered.length === 0) {
      if (els.emptyState) els.emptyState.hidden = false;
      if (els.resultsSummary) els.resultsSummary.textContent = "0 desserts found";
      return;
    }

    if (els.emptyState) els.emptyState.hidden = true;
    const fragment = document.createDocumentFragment();
    filtered.forEach((dessert) => {
      fragment.appendChild(createDessertCard(dessert));
    });
    els.grid.appendChild(fragment);

    if (els.resultsSummary) {
      let label = "traditional sweets";
      if (pageMode === "world") {
        label = state.activeFilter === "all"
          ? "international desserts across 6 continents"
          : `${state.activeFilter} desserts`;
      } else if (pageMode === "gluten-free") {
        label = "gluten-free desserts";
      } else {
        const filterLabels = {
          all: "traditional sweets",
          vegetarian: "vegetarian sweets",
          "gluten-free": "gluten-free traditional sweets",
          chilled: "chilled & creamy sweets"
        };
        label = filterLabels[state.activeFilter] || "traditional sweets";
      }

      const searchSuffix = state.searchQuery.trim()
        ? ` matching "${state.searchQuery.trim()}"`
        : "";
      els.resultsSummary.textContent = `Showing ${filtered.length} ${label}${searchSuffix}`;
    }
  }

  function updateResetPricesVisibility() {
    if (!els.resetPricesBtn) return;
    const hasCustomPrices = Object.keys(state.customPrices).length > 0;
    els.resetPricesBtn.hidden = !hasCustomPrices;
  }

  /* ------------------------------------------------------------------------
     Cart Management (Synchronized across pages via localStorage)
     ------------------------------------------------------------------------ */
  function persistAndRefreshCart() {
    storage.saveCart(state.cart);
    updateCartBadge(true);
    renderCart();
  }

  function addToCart(dessertId, buttonEl) {
    const dessert = getDessertById(dessertId);
    if (!dessert) return;

    const existing = state.cart.find((item) => item.id === dessertId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ id: dessertId, qty: 1, name: dessert.name, price: getPrice(dessert), image: dessert.image });
    }

    persistAndRefreshCart();
    showToast(`Added ${dessert.name} to your cart`);

    if (buttonEl) {
      const originalHtml = buttonEl.innerHTML;
      buttonEl.classList.add("is-added");
      // Icon buttons show a tick; text buttons (the Details popup) say so
      buttonEl.innerHTML = buttonEl.classList.contains("bc-add-icon")
        ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
        : "Added to Cart ✓";
      window.setTimeout(() => {
        buttonEl.classList.remove("is-added");
        buttonEl.innerHTML = originalHtml;
      }, 950);
    }
  }

  function updateCartItemQty(dessertId, delta) {
    const idx = state.cart.findIndex((item) => item.id === dessertId);
    if (idx === -1) return;

    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    persistAndRefreshCart();
  }

  function removeCartItem(dessertId) {
    state.cart = state.cart.filter((item) => item.id !== dessertId);
    persistAndRefreshCart();
  }

  function clearCart() {
    state.cart = [];
    persistAndRefreshCart();
    showToast("Cart cleared");
  }

  function updateCartBadge(animate) {
    if (!els.cartCount) return;
    const total = getTotalCartCount();
    els.cartCount.textContent = String(total);

    if (animate) {
      els.cartCount.classList.remove("is-bump");
      void els.cartCount.offsetWidth;
      els.cartCount.classList.add("is-bump");
    }
  }

  function renderCart() {
    if (!els.cartItemsContainer) return;
    const totalCount = getTotalCartCount();
    if (els.cartDrawerSubtitle) {
      els.cartDrawerSubtitle.textContent =
        totalCount === 1 ? "1 item selected" : `${totalCount} items selected`;
    }

    if (state.cart.length === 0) {
      els.cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <h3>Your Crumbery box is empty</h3>
          <p>Add traditional or international desserts to build your bespoke Crumbery box.</p>
        </div>
      `;
      if (els.cartSubtotal) els.cartSubtotal.textContent = "Rs 0";
      if (els.checkoutBtn) els.checkoutBtn.disabled = true;
      if (els.clearCartBtn) els.clearCartBtn.disabled = true;
      return;
    }

    if (els.checkoutBtn) els.checkoutBtn.disabled = false;
    if (els.clearCartBtn) els.clearCartBtn.disabled = false;

    let subtotal = 0;
    const fragment = document.createDocumentFragment();

    state.cart.forEach((entry) => {
      // Items added on other pages carry their own name, price and photo (shared cart)
      const known = getDessertById(entry.id);
      const dessert = known || {
        id: entry.id,
        name: entry.name || "Crumbery bake",
        image: window.CrumberyCart ? window.CrumberyCart.img(entry.image) : entry.image,
        serving: "From our menu"
      };
      if (!known && entry.price == null) return;

      const unitPrice = known ? getPrice(known) : Number(entry.price);
      const lineTotal = unitPrice * entry.qty;
      subtotal += lineTotal;

      const itemEl = document.createElement("div");
      itemEl.className = "cart-item";
      itemEl.innerHTML = `
        <img class="cart-item-img" src="${dessert.image}" alt="${dessert.name}" />
        <div class="cart-item-info">
          <div class="cart-item-top">
            <h4 class="cart-item-name">${dessert.name}</h4>
            <button type="button" class="cart-remove-btn" data-remove="${dessert.id}">
              Remove
            </button>
          </div>
          <span class="cart-item-price">${formatPkr(unitPrice)} &middot; ${dessert.serving}</span>
          <div class="cart-item-controls">
            <div class="qty-stepper" aria-label="Quantity for ${dessert.name}">
              <button type="button" class="qty-btn" data-qty-dec="${dessert.id}" aria-label="Decrease quantity">&minus;</button>
              <span class="qty-value">${entry.qty}</span>
              <button type="button" class="qty-btn" data-qty-inc="${dessert.id}" aria-label="Increase quantity">+</button>
            </div>
            <span class="cart-line-total">${formatPkr(lineTotal)}</span>
          </div>
        </div>
      `;

      const img = itemEl.querySelector(".cart-item-img");
      img.addEventListener(
        "error",
        () => {
          img.src = buildFallbackSvg(dessert.name);
        },
        { once: true }
      );

      itemEl.querySelector("[data-qty-dec]").addEventListener("click", () => updateCartItemQty(dessert.id, -1));
      itemEl.querySelector("[data-qty-inc]").addEventListener("click", () => updateCartItemQty(dessert.id, 1));
      itemEl.querySelector("[data-remove]").addEventListener("click", () => removeCartItem(dessert.id));

      fragment.appendChild(itemEl);
    });

    els.cartItemsContainer.innerHTML = "";
    els.cartItemsContainer.appendChild(fragment);
    if (els.cartSubtotal) els.cartSubtotal.textContent = formatPkr(subtotal);
  }

  /* ------------------------------------------------------------------------
     Drawer, Navigation & Event Binding
     ------------------------------------------------------------------------ */
  function openCartDrawer() {
    if (!els.cartDrawer || !els.cartBackdrop) return;
    els.cartDrawer.hidden = false;
    els.cartBackdrop.hidden = false;
    if (els.cartToggle) els.cartToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (els.cartClose) els.cartClose.focus();
  }

  function closeCartDrawer() {
    if (!els.cartDrawer || !els.cartBackdrop) return;
    els.cartDrawer.hidden = true;
    els.cartBackdrop.hidden = true;
    if (els.cartToggle) {
      els.cartToggle.setAttribute("aria-expanded", "false");
      els.cartToggle.focus();
    }
    document.body.style.overflow = "";
  }

  function setFilter(filterName) {
    state.activeFilter = filterName;
    els.filterPills.forEach((pill) => {
      const isActive = pill.dataset.filter === filterName;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-pressed", String(isActive));
    });
    renderDesserts();
  }

  function setActiveNav(navKey) {
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.nav === navKey);
    });
  }

  function closeMobileMenu() {
    if (!els.navPanel || !els.navToggle) return;
    els.navPanel.classList.remove("is-open");
    els.navToggle.setAttribute("aria-expanded", "false");
  }

  // Card quantity stepper (js/card-stepper.js) changes the cart through these
  window.CrumberyCardActions = {
    add: (id) => addToCart(id),
    change: (id, delta) => updateCartItemQty(id, delta),
  };

  function bindEvents() {
    if (els.sortSelect) els.sortSelect.addEventListener("change", renderDesserts);

    // Search
    if (els.searchInput) {
      els.searchInput.addEventListener("input", (event) => {
        state.searchQuery = event.target.value;
        if (els.searchClear) els.searchClear.hidden = state.searchQuery.length === 0;
        renderDesserts();
      });
    }

    if (els.searchForm) {
      els.searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const collection = document.getElementById("collection");
        if (collection) collection.scrollIntoView({ behavior: "smooth" });
        closeMobileMenu();
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener("click", () => {
        state.searchQuery = "";
        if (els.searchInput) {
          els.searchInput.value = "";
          els.searchInput.focus();
        }
        els.searchClear.hidden = true;
        renderDesserts();
      });
    }

    // Filter pills / continent buttons
    els.filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        setFilter(pill.dataset.filter);
      });
    });

    // Clear filters
    if (els.clearFiltersBtn) {
      els.clearFiltersBtn.addEventListener("click", () => {
        state.searchQuery = "";
        if (els.searchInput) els.searchInput.value = "";
        if (els.searchClear) els.searchClear.hidden = true;
        setFilter("all");
        setActiveNav(pageMode === "world" ? "world" : pageMode === "gluten-free" ? "gluten-free" : "home");
      });
    }

    // Reset edited prices
    if (els.resetPricesBtn) {
      els.resetPricesBtn.addEventListener("click", () => {
        state.customPrices = storage.resetCustomPrices();
        updateResetPricesVisibility();
        renderDesserts();
        renderCart();
        showToast("Restored default PKR prices");
      });
    }

    // Hero Gluten-Free CTA (on Traditional Sweets page)
    if (els.heroGfBtn) {
      els.heroGfBtn.addEventListener("click", () => {
        setFilter("gluten-free");
        setActiveNav("gluten-free");
        const collection = document.getElementById("collection");
        if (collection) collection.scrollIntoView({ behavior: "smooth" });
      });
    }

    // Navigation links (in-page filtering when staying on current page)
    els.navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        const target = link.dataset.nav;
        if (pageMode === "traditional") {
          if (target === "home") {
            setActiveNav("home");
            setFilter("all");
          } else if (target === "gluten-free") {
            setActiveNav("gluten-free");
            setFilter("gluten-free");
          }
        } else if (pageMode === "world" && target === "world") {
          setActiveNav("world");
          setFilter("all");
        }
        closeMobileMenu();
      });
    });

    // Mobile menu toggle
    if (els.navToggle && els.navPanel) {
      els.navToggle.addEventListener("click", () => {
        const willOpen = !els.navPanel.classList.contains("is-open");
        els.navPanel.classList.toggle("is-open", willOpen);
        els.navToggle.setAttribute("aria-expanded", String(willOpen));
      });
    }

    // Cart Drawer controls
    if (els.cartToggle) {
      els.cartToggle.addEventListener("click", () => {
        closeMobileMenu();
        openCartDrawer();
      });
    }
    if (els.footerOpenCart) els.footerOpenCart.addEventListener("click", openCartDrawer);
    if (els.cartClose) els.cartClose.addEventListener("click", closeCartDrawer);
    if (els.cartBackdrop) els.cartBackdrop.addEventListener("click", closeCartDrawer);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && els.cartDrawer && !els.cartDrawer.hidden) {
        closeCartDrawer();
      }
    });

    if (els.clearCartBtn) els.clearCartBtn.addEventListener("click", clearCart);

    if (els.checkoutBtn) {
      els.checkoutBtn.addEventListener("click", () => {
        if (state.cart.length === 0) return;
        const totalItems = getTotalCartCount();
        const totalAmount = els.cartSubtotal ? els.cartSubtotal.textContent : "Rs 0";
        state.cart = [];
        storage.saveCart(state.cart);
        updateCartBadge(true);
        if (els.cartDrawerSubtitle) els.cartDrawerSubtitle.textContent = "Order confirmed";
        if (els.cartSubtotal) els.cartSubtotal.textContent = "Rs 0";
        els.checkoutBtn.disabled = true;
        if (els.clearCartBtn) els.clearCartBtn.disabled = true;
        if (els.cartItemsContainer) {
          els.cartItemsContainer.innerHTML = `
            <div class="order-confirmation">
              <h3>Thank you for your order!</h3>
              <p>
                We have received your Crumbery dessert order (${totalItems} item${totalItems > 1 ? "s" : ""},
                total <strong>${totalAmount}</strong>). Your treats are being freshly packed.
              </p>
            </div>
          `;
        }
      });
    }

    // Sync cart and custom prices across open tabs/windows
    window.addEventListener("storage", (event) => {
      if (event.key === (window.CrumberyCart ? window.CrumberyCart.KEY : "crumbery_traditional_sweets_cart_v1")) {
        state.cart = storage.getCart();
        updateCartBadge(false);
        renderCart();
      } else if (event.key === "crumbery_traditional_sweets_prices_v1") {
        state.customPrices = storage.getCustomPrices();
        updateResetPricesVisibility();
        renderDesserts();
        renderCart();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    if (els.countAll) els.countAll.textContent = String(pageDesserts.length);
    if (els.currentYear) els.currentYear.textContent = String(new Date().getFullYear());

    // Apply URL query filter when navigating from another page (e.g. ?filter=gluten-free or ?continent=Asia)
    const params = new URLSearchParams(window.location.search);
    const initialFilter = params.get("filter");
    const initialContinent = params.get("continent");

    if (pageMode === "traditional" && initialFilter === "gluten-free") {
      state.activeFilter = "gluten-free";
      setActiveNav("gluten-free");
      els.filterPills.forEach((pill) => {
        const isActive = pill.dataset.filter === "gluten-free";
        pill.classList.toggle("is-active", isActive);
        pill.setAttribute("aria-pressed", String(isActive));
      });
    } else if (pageMode === "world" && initialContinent) {
      const validContinents = ["Asia", "Africa", "Europe", "North America", "South America", "Oceania"];
      if (validContinents.includes(initialContinent)) {
        state.activeFilter = initialContinent;
        els.filterPills.forEach((pill) => {
          const isActive = pill.dataset.filter === initialContinent;
          pill.classList.toggle("is-active", isActive);
          pill.setAttribute("aria-pressed", String(isActive));
        });
      }
    }

    updateResetPricesVisibility();
    updateCartBadge(false);
    renderDesserts();
    renderCart();
    bindEvents();
  }

  init();
})();
