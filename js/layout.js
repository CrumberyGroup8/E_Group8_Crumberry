/**
 * Shared header/footer injector for all Crumbery pages.
 * Marks the active navigation link and wires the footer newsletter form.
 */

import { getMember } from './store.js';
import './site-footer.js';

// Same links, in the same order, as every other page's header (see css/theme.css).
const NAV_LEFT = [
  { label: 'Home', href: 'index.html' },
  { label: 'Menu', href: 'pages/menu.html' },
  { label: 'Desserts', href: 'traditional-sweets.html' },
  { label: 'Cake Studio', href: 'studio.html' },
];

const NAV_RIGHT = [
  { label: 'Rewards', href: 'rewards.html' },
  { label: 'Delivery', href: 'estimate.html' },
  { label: 'About', href: 'pages/about.html' },
];

const MOBILE_NAV_LINKS = [...NAV_LEFT, ...NAV_RIGHT, { label: 'Cart', href: 'pages/cart.html' }];

function getCurrentPage() {
  const path = window.location.pathname.split('/').pop();
  return path && path.length > 0 ? path : 'index.html';
}

function renderHeader(targetEl) {
  const current = getCurrentPage();
  const member = getMember();

  const linkHtml = (item) => {
    const isActive = current === item.href;
    return `<li><a class="site-nav__link" href="${item.href}" ${isActive ? 'aria-current="page"' : ''}>${item.label}</a></li>`;
  };

  targetEl.innerHTML = `
    <nav class="site-nav" aria-label="Main navigation">
      <div class="d-none d-lg-block">
        <ul class="site-nav__group site-nav__group--left">
          ${NAV_LEFT.map(linkHtml).join('')}
        </ul>
      </div>

      <div class="d-lg-none">
        <button class="nav-hamburger" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileNavOffcanvas" aria-controls="mobileNavOffcanvas" aria-label="Open menu">
          Menu
        </button>
      </div>

      <a href="index.html" class="site-nav__brand wordmark" aria-label="Crumbery home">crumbery</a>

      <div class="d-none d-lg-flex align-items-center justify-content-start gap-3">
        <ul class="site-nav__group site-nav__group--right">
          ${NAV_RIGHT.map(linkHtml).join('')}
          <li><a class="site-nav__cart" href="pages/cart.html">Cart</a></li>
        </ul>
      </div>

      <div class="d-lg-none text-end">
        <a class="site-nav__cart" href="pages/cart.html">Cart</a>
      </div>
    </nav>

    <div class="offcanvas offcanvas-start offcanvas-crumbery" tabindex="-1" id="mobileNavOffcanvas" aria-labelledby="mobileNavLabel">
      <div class="offcanvas-header">
        <span class="offcanvas-title wordmark fs-2" id="mobileNavLabel">crumbery</span>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close navigation"></button>
      </div>
      <div class="offcanvas-body d-flex flex-column gap-3">
        <div class="d-flex align-items-center justify-content-between p-2 rounded-3" style="background: rgba(201, 80, 58, 0.14);">
          <span class="small fw-bold" id="mobileMenuGreeting">Hi ${member.name}</span>
          <span class="badge rounded-pill" id="mobileMenuPoints" style="background: var(--terracotta); color: var(--cream);">${member.balance} pts</span>
        </div>
        <ul class="list-unstyled d-flex flex-column gap-2 mb-0">
          ${MOBILE_NAV_LINKS.map((item) => `
            <li>
              <a class="site-nav__link fs-6 d-block py-2" href="${item.href}" ${current === item.href ? 'aria-current="page"' : ''}>
                ${item.label}
              </a>
            </li>
          `).join('')}
        </ul>
        <div class="mt-auto pt-3 border-top small opacity-75">
          <div>Contact: <strong>+92 51 265 4321</strong></div>
          <div>hello@crumbery.pk</div>
        </div>
      </div>
    </div>
  `;
}

// The footer is shared with every other page: js/site-footer.js renders it
// into #siteFooterSlot (imported above).

function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal-on-scroll');
  if (!targets.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-reveal');

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: '0px 0px -60px 0px' }
  );

  targets.forEach((el) => observer.observe(el));

  // Each section waits until it is scrolled into view. When printing, show everything.
  window.addEventListener('beforeprint', () => {
    targets.forEach((el) => el.classList.add('is-visible'));
  });
}

function updateMobileGreeting(member) {
  const m = member || getMember();
  const greetingEl = document.getElementById('mobileMenuGreeting');
  const pointsEl = document.getElementById('mobileMenuPoints');
  if (greetingEl) greetingEl.textContent = `Hi ${m.name}`;
  if (pointsEl) pointsEl.textContent = `${m.balance} pts`;
}

// Header Cart count from the site-wide cart (same key as js/shared-cart.js)
function initHeaderCartCount() {
  const links = document.querySelectorAll('.site-nav__cart');
  if (!links.length) return;
  const spans = Array.from(links).map((link) => {
    const span = document.createElement('span');
    span.className = 'site-nav__cart-count';
    span.setAttribute('aria-label', 'items in cart');
    link.appendChild(span);
    return span;
  });
  const sync = () => {
    let n = 0;
    try {
      const items = JSON.parse(localStorage.getItem('crumbery_cart') || '[]');
      if (Array.isArray(items)) n = items.reduce((sum, item) => sum + (Number(item.qty ?? item.quantity) || 0), 0);
    } catch (error) {
      n = 0;
    }
    spans.forEach((span) => {
      span.textContent = String(n);
      span.hidden = n === 0;
    });
  };
  sync();
  window.addEventListener('storage', (e) => {
    if (e.key === 'crumbery_cart') sync();
  });
}

export function initLayout() {
  const headerSlot = document.getElementById('siteHeaderSlot');
  const footerSlot = document.getElementById('siteFooterSlot');

  if (headerSlot) renderHeader(headerSlot);
  if (footerSlot && window.CrumberyFooter) window.CrumberyFooter.render(footerSlot);
  initScrollReveal();
  initHeaderCartCount();

  window.addEventListener('crumbery:member-changed', (e) => updateMobileGreeting(e.detail));
  window.addEventListener('storage', (e) => {
    if (e.key === 'crumbery_member') updateMobileGreeting();
  });
}

initLayout();
