/**
 * Butter and Crumb — Page Rendering, Search, Allergen Tags, Quick-View & Reviews
 */

const REVIEWS_STORAGE_KEY = "butterCrumbReviews";

/**
 * Generates HTML markup for a single product card matching the paper prototype.
 */
function createProductCardHtml(product) {
  const allergenPills = product.allergens
    .map((allergen) => `<span class="bc-allergen-tag">${allergen}</span>`)
    .join("");

  return `
    <article class="bc-product-card"${product.category === "pastries" ? ` id="pastry-${product.id}"` : ""} aria-label="${product.name}">
      <div class="bc-product-img-wrap">
        <img src="${product.image}" alt="${product.alt}" class="bc-product-img" loading="lazy">
        <span class="bc-category-badge">${product.categoryLabel}</span>
      </div>
      <h3 class="bc-product-title">${product.name}</h3>
      <p class="bc-product-price">${formatPrice(product.price)}</p>
      <p class="small text-muted mb-2">${product.description}</p>
      <div class="bc-allergen-group" aria-label="Allergens: ${product.allergens.join(", ")}">
        <span class="bc-allergen-label">Allergens:</span>
        ${allergenPills}
      </div>
      <div class="mt-auto bc-card-actions">
        <button type="button" class="bc-details-btn" data-quick-view="${product.id}" aria-label="View details for ${product.name}">
          Details
        </button>
        <button type="button" class="bc-add-icon" data-add-cart="${product.id}" aria-label="Add ${product.name} to cart" title="Add to cart">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M12 12v5M9.5 14.5h5"/></svg>
        </button>
      </div>
    </article>
  `;
}

/**
 * Renders a list of products into a grid container with a Bootstrap column class.
 */
function renderProductGrid(container, products, colClass) {
  if (!container) {
    return;
  }

  if (products.length === 0) {
    container.innerHTML = "";
    return;
  }

  container.innerHTML = products
    .map((product) => `<div class="${colClass}">${createProductCardHtml(product)}</div>`)
    .join("");
}

/**
 * Delegated click listener for Add to Cart and Quick-View buttons across grids.
 */
function initProductCardActions() {
  document.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add-cart]");
    if (addBtn) {
      addToCart(addBtn.getAttribute("data-add-cart"), addBtn);
      return;
    }

    const viewBtn = event.target.closest("[data-quick-view]");
    if (viewBtn) {
      openQuickViewModal(viewBtn.getAttribute("data-quick-view"));
    }
  });
}

/**
 * Opens the Product Quick-View modal with full details and allergen notice.
 */
function openQuickViewModal(productId) {
  const product = BAKERY_PRODUCTS.find((item) => item.id === productId);
  const modalEl = document.getElementById("productQuickViewModal");
  if (!product || !modalEl || typeof bootstrap === "undefined") {
    return;
  }

  document.getElementById("quickViewTitle").textContent = product.name;
  document.getElementById("quickViewImage").src = product.image;
  document.getElementById("quickViewImage").alt = product.alt;
  document.getElementById("quickViewPrice").textContent = formatPrice(product.price);
  document.getElementById("quickViewDesc").textContent = product.description;
  document.getElementById("quickViewAllergens").innerHTML = product.allergens
    .map((a) => `<span class="bc-allergen-tag">${a}</span>`)
    .join("");

  const addModalBtn = document.getElementById("quickViewAddBtn");
  addModalBtn.onclick = () => addToCart(product.id, addModalBtn);

  bootstrap.Modal.getOrCreateInstance(modalEl).show();
}

/* ==========================================================================
   Page 1: Menu Page Logic (Popular Products + Reviews)
   ========================================================================== */
function getStoredReviews() {
  try {
    const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!saved) {
      return [...INITIAL_REVIEWS];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...INITIAL_REVIEWS];
  } catch (error) {
    return [...INITIAL_REVIEWS];
  }
}

function renderReviews(reviews) {
  const reviewsGrid = document.getElementById("reviewsGrid");
  const avgEl = document.getElementById("averageRatingDisplay");
  if (!reviewsGrid) {
    return;
  }

  if (avgEl && reviews.length > 0) {
    const avg = (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1);
    avgEl.textContent = `${avg} / 5 (${reviews.length} reviews)`;
  }

  reviewsGrid.innerHTML = reviews
    .map((rev) => {
      const stars = "&#9733;".repeat(rev.rating) + "&#9734;".repeat(5 - rev.rating);
      return `
        <div class="col-md-6">
          <article class="bc-review-card">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="bc-stars" aria-label="${rev.rating} out of 5 stars">${stars}</span>
              <span class="bc-review-product-pill">${rev.productName}</span>
            </div>
            <p class="mb-2">"${rev.comment}"</p>
            <div class="d-flex justify-content-between small text-muted">
              <strong style="color: var(--bc-espresso);">${rev.customerName}</strong>
              <span>${rev.date}</span>
            </div>
          </article>
        </div>
      `;
    })
    .join("");
}

function initMenuPage() {
  // The full menu: every bakery product, popular ones first ("Featured" order)
  const menuItems = [
    ...BAKERY_PRODUCTS.filter((item) => item.showOnMenu),
    ...BAKERY_PRODUCTS.filter((item) => !item.showOnMenu),
  ];
  initShopCatalog({
    grid: "popularProductsGrid", search: "menuSearchInput", clear: "clearMenuSearch", sort: "menuSortSelect",
    count: "menuResultCount", empty: "menuEmptyState", reset: "resetMenuBtn",
    items: menuItems,
    noun: ["item", "items"],
    chipAttr: "data-menu-filter",
    filters: {
      cakes: (item) => item.category === "cakes",
      breads: (item) => item.category === "breads",
      pastries: (item) => item.category === "pastries",
      treats: (item) => item.category === "treats",
    },
  });

  // Morning pastries (also featured on the home page, whose cards link here)
  const pastriesGrid = document.getElementById("pastriesGrid");
  if (pastriesGrid) {
    renderProductGrid(pastriesGrid, BAKERY_PRODUCTS.filter((item) => item.showOnPastries), "col-lg-4 col-md-6");
    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) setTimeout(() => target.scrollIntoView({ block: "center" }), 50);
    }
  }

  // Populate product dropdown in Review Form
  const reviewProductSelect = document.getElementById("reviewProduct");
  if (reviewProductSelect) {
    reviewProductSelect.innerHTML =
      '<option value="">Select a bakery item...</option>' +
      popularProducts.map((p) => `<option value="${p.name}">${p.name}</option>`).join("");
  }

  let currentReviews = getStoredReviews();
  renderReviews(currentReviews);

  // Filter reviews by product
  const filterSelect = document.getElementById("reviewFilterSelect");
  if (filterSelect) {
    filterSelect.innerHTML =
      '<option value="all">All Reviewed Items</option>' +
      [...new Set(currentReviews.map((r) => r.productName))]
        .map((name) => `<option value="${name}">${name}</option>`)
        .join("");

    filterSelect.addEventListener("change", () => {
      const selected = filterSelect.value;
      const filtered =
        selected === "all"
          ? currentReviews
          : currentReviews.filter((r) => r.productName === selected);
      renderReviews(filtered);
    });
  }

  // Review Form Validation & Submission
  const reviewForm = document.getElementById("reviewForm");
  if (reviewForm) {
    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = document.getElementById("reviewerName");
      const productInput = document.getElementById("reviewProduct");
      const ratingInput = document.getElementById("reviewRating");
      const commentInput = document.getElementById("reviewComment");
      const feedbackEl = document.getElementById("reviewFormFeedback");

      const name = nameInput.value.trim();
      const productName = productInput.value.trim();
      const rating = Number(ratingInput.value);
      const comment = commentInput.value.trim();

      const errors = [];
      if (name.length < 2) errors.push("Please enter your name (at least 2 characters).");
      if (!productName) errors.push("Please select a product.");
      if (!(rating >= 1 && rating <= 5)) errors.push("Please select a rating between 1 and 5.");
      if (comment.length < 10) errors.push("Review comment must be at least 10 characters.");

      if (errors.length > 0) {
        feedbackEl.className = "alert alert-danger py-2 small mt-2 mb-0";
        feedbackEl.textContent = errors[0];
        return;
      }

      const newReview = {
        id: "rev-" + Date.now(),
        customerName: name,
        productName: productName,
        rating: rating,
        comment: comment,
        date: "Just now"
      };

      currentReviews = [newReview, ...currentReviews];
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(currentReviews));
      renderReviews(currentReviews);
      reviewForm.reset();

      feedbackEl.className = "alert alert-success py-2 small mt-2 mb-0";
      feedbackEl.textContent = "Thank you! Your review has been published.";
    });
  }
}

/* ==========================================================================
   Shop catalog: search + filter chips + sort, the same on Menu, Cakes and Breads
   (and the same controls as the dessert pages, see css/shop-toolbar.css)
   ========================================================================== */
function initShopCatalog(opts) {
  const grid = document.getElementById(opts.grid);
  if (!grid) return;
  const searchInput = document.getElementById(opts.search);
  const clearBtn = document.getElementById(opts.clear);
  const sortSelect = document.getElementById(opts.sort);
  const countLabel = document.getElementById(opts.count);
  const emptyState = document.getElementById(opts.empty);
  const emptyQuery = opts.emptyQuery ? document.getElementById(opts.emptyQuery) : null;
  const resetBtn = document.getElementById(opts.reset);
  const chips = document.querySelectorAll(`[${opts.chipAttr}]`);
  let activeFilter = "all";

  function update() {
    const raw = searchInput ? searchInput.value.trim() : "";
    const query = raw.toLowerCase();
    if (clearBtn) clearBtn.classList.toggle("d-none", !query);

    let list = opts.items.filter((item) => {
      if (activeFilter !== "all" && !opts.filters[activeFilter](item)) return false;
      if (!query) return true;
      return `${item.name} ${item.description} ${item.categoryLabel || ""}`.toLowerCase().includes(query);
    });

    const mode = sortSelect ? sortSelect.value : "default";
    if (mode === "price-asc") list = [...list].sort((x, y) => x.price - y.price);
    else if (mode === "price-desc") list = [...list].sort((x, y) => y.price - x.price);
    else if (mode === "name-asc") list = [...list].sort((x, y) => x.name.localeCompare(y.name));

    if (countLabel) {
      const total = opts.items.length;
      countLabel.textContent = list.length === total && !query
        ? `Showing all ${total} ${opts.noun[1]}`
        : `Showing ${list.length} of ${total} ${opts.noun[1]}${raw ? ` for "${raw}"` : ""}`;
    }

    if (list.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.classList.remove("d-none");
      if (emptyQuery) emptyQuery.textContent = raw;
    } else {
      if (emptyState) emptyState.classList.add("d-none");
      renderProductGrid(grid, list, "col-lg-4 col-md-6");
    }
  }

  function setFilter(value) {
    activeFilter = value;
    chips.forEach((chip) => {
      const on = chip.getAttribute(opts.chipAttr) === value;
      chip.classList.toggle("is-active", on);
      chip.classList.toggle("active", on);
      chip.setAttribute("aria-pressed", String(on));
    });
    update();
  }

  function reset() {
    if (searchInput) searchInput.value = "";
    if (sortSelect) sortSelect.value = "default";
    setFilter("all");
    if (searchInput) searchInput.focus();
  }

  chips.forEach((chip) => chip.addEventListener("click", () => setFilter(chip.getAttribute(opts.chipAttr))));
  if (searchInput) searchInput.addEventListener("input", update);
  if (sortSelect) sortSelect.addEventListener("change", update);
  if (clearBtn) clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    update();
    searchInput.focus();
  });
  if (resetBtn) resetBtn.addEventListener("click", reset);

  update();
}

function initCakesPage() {
  initShopCatalog({
    grid: "cakesGrid", search: "cakesSearchInput", clear: "clearCakesSearch", sort: "cakesSortSelect",
    count: "cakesResultCount", empty: "cakesEmptyState", emptyQuery: "cakesEmptyQuery", reset: "resetCakesSearchBtn",
    items: BAKERY_PRODUCTS.filter((item) => item.showOnCakes),
    noun: ["cake", "cakes"],
    chipAttr: "data-cake-filter",
    filters: {
      "under-1500": (cake) => cake.price < 1500,
      "1500-2000": (cake) => cake.price >= 1500 && cake.price <= 2000,
      "over-2000": (cake) => cake.price > 2000,
    },
  });
}

function initBreadsPage() {
  initShopCatalog({
    grid: "breadsGrid", search: "breadsSearchInput", clear: "clearBreadsSearch", sort: "breadsSortSelect",
    count: "breadsResultCount", empty: "breadsEmptyState", reset: "resetBreadsFilterBtn",
    items: BAKERY_PRODUCTS.filter((item) => item.showOnBreads),
    noun: ["bread", "breads"],
    chipAttr: "data-bread-filter",
    filters: {
      "dairy-free": (bread) => !bread.allergens.includes("Milk"),
      "milk-enriched": (bread) => bread.allergens.includes("Milk"),
    },
  });
}

/* ==========================================================================
   Bootstrap App Initialization
   ========================================================================== */
// Card quantity stepper (js/card-stepper.js) changes the cart through these
window.CrumberyCardActions = {
  add: (id) => addToCart(id),
  change: (id, delta) => updateCartQuantity(id, delta),
};

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderCartDrawer();
  initCartDrawerEvents();
  initProductCardActions();

  const pageName = document.body.getAttribute("data-page");
  if (pageName === "menu") initMenuPage();
  if (pageName === "cakes") initCakesPage();
  if (pageName === "breads") initBreadsPage();
});
