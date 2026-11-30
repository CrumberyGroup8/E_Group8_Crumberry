/**
 * Shared header menu drawer for pages that do not load Bootstrap.
 * Opens #cbDrawer from any [data-cb-drawer-open] button and closes it from
 * [data-cb-drawer-close], the Escape key, or a link inside it.
 * It looks and behaves like the Bootstrap offcanvas menu on studio/rewards/estimate.
 */
(function () {
  const drawer = document.getElementById('cbDrawer');
  if (!drawer) return;

  const openers = document.querySelectorAll('[data-cb-drawer-open]');
  let lastFocus = null;

  function open() {
    lastFocus = document.activeElement;
    drawer.hidden = false;
    // next frame so the slide-in transition runs
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    openers.forEach((btn) => btn.setAttribute('aria-expanded', 'true'));
    document.body.style.overflow = 'hidden';
    const first = drawer.querySelector('.cb-drawer__close');
    if (first) first.focus();
  }

  function close() {
    drawer.classList.remove('is-open');
    openers.forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
    document.body.style.overflow = '';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => { drawer.hidden = true; }, reduced ? 0 : 250);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  openers.forEach((btn) => btn.addEventListener('click', open));
  drawer.querySelectorAll('[data-cb-drawer-close], a').forEach((el) => el.addEventListener('click', close));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.hidden) close();
  });
})();

/**
 * Header Cart. Pages with their own cart drawer (desserts, menu/cakes/breads)
 * keep their cart button in the page but hidden; the header Cart opens that
 * drawer instead of leaving the page, and shows the same item count.
 */
(function () {
  const headerCarts = document.querySelectorAll('.site-nav__cart');
  const pageCart = document.querySelector('.cb-pagebar #cart-toggle, .cb-pagebar .bc-cart-btn');
  const pageBadge = document.querySelector('.cb-pagebar #cart-count, .cb-pagebar [data-cart-count], .cb-pagebar #header-cart-count');
  if (!headerCarts.length) return;

  if (pageCart) {
    headerCarts.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        pageCart.click();
      });
    });
  }

  const counts = Array.from(headerCarts).map((link) => {
    const span = document.createElement('span');
    span.className = 'site-nav__cart-count';
    span.setAttribute('aria-label', 'items in cart');
    link.appendChild(span);
    return span;
  });

  // One cart for the whole site (js/shared-cart.js); fall back to the page's own badge
  const readCount = () => {
    if (window.CrumberyCart) return window.CrumberyCart.count();
    return pageBadge ? parseInt(pageBadge.textContent, 10) || 0 : 0;
  };

  const sync = () => {
    const n = readCount();
    counts.forEach((span) => {
      span.textContent = String(n);
      span.hidden = n === 0;
    });
  };
  sync();
  window.addEventListener('crumbery:cart', sync);
  window.addEventListener('storage', sync);
  if (pageBadge) new MutationObserver(sync).observe(pageBadge, { childList: true, characterData: true, subtree: true });
})();

/**
 * Header Account link. Every header has a .site-nav__account link to
 * pages/account.html; it reads "Sign in" until someone signs in on that page
 * (js/shared-auth-nav.js stores them under crumbery_current_user), then "Account".
 */
(function () {
  const links = document.querySelectorAll('.site-nav__account');
  if (!links.length) return;

  const sync = () => {
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem('crumbery_current_user') || 'null');
    } catch (error) {
      user = null;
    }
    const signedIn = Boolean(user && user.name);
    links.forEach((link) => {
      const label = signedIn ? 'Account' : 'Sign in';
      link.title = signedIn ? `Signed in as ${user.name}` : 'Sign in or create an account';
      // The desktop header shows a person icon; the mobile menu shows the word
      if (link.classList.contains('site-nav__account--icon')) link.setAttribute('aria-label', label);
      else link.textContent = label;
    });
  };
  sync();
  window.addEventListener('crumbery:user', sync);
  window.addEventListener('storage', (e) => {
    if (e.key === 'crumbery_current_user') sync();
  });
})();
