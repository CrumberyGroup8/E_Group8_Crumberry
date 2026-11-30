/**
 * Sweet Rewards page (rewards.html).
 * Renders the member's points, tier progress, tier cards, rewards catalogue and
 * points history from REWARDS in config.js. No sign-in: there is one member profile.
 */

import { REWARDS } from './config.js';
import { getMember, getTierForPoints, redeemPoints } from './store.js';

const $ = (sel) => document.querySelector(sel);
const fmt = (n) => Math.abs(n).toLocaleString('en-PK');
const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const TIER_ICONS = {
  crumb: '<svg width="36" height="36" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="16" fill="#FCEBD8" stroke="#3B2314" stroke-width="2"/><ellipse cx="18" cy="22" rx="9" ry="5" fill="#C9503A"/><rect x="11" y="14" width="14" height="8" rx="3" fill="#F3D9BF"/><rect x="14" y="11" width="8" height="5" rx="2" fill="#F3D9BF"/></svg>',
  loaf: '<svg width="36" height="36" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="16" fill="#F8E08E" stroke="#3B2314" stroke-width="2"/><rect x="8" y="15" width="20" height="10" rx="4" fill="#C9503A"/><ellipse cx="18" cy="15" rx="10" ry="5" fill="#F3D9BF" stroke="#3B2314" stroke-width="1.2"/><path d="M13 12 Q18 8 23 12" stroke="#3B2314" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
  crust: '<svg width="36" height="36" viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="16" fill="#5B2A4A" stroke="#3B2314" stroke-width="2"/><ellipse cx="18" cy="21" rx="11" ry="6" fill="#C9503A"/><ellipse cx="18" cy="17" rx="11" ry="6" fill="#F3D9BF" stroke="#3B2314" stroke-width="1"/><ellipse cx="18" cy="13" rx="11" ry="6" fill="#F8E08E" stroke="#3B2314" stroke-width="1"/><circle cx="18" cy="9" r="2.5" fill="#FCEBD8" stroke="#3B2314" stroke-width="1"/></svg>',
};

let historyFilter = 'all';
let pendingReward = null;
let shownBalance = null;

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/* ---------- hero ---------- */

function renderHero(member, tier) {
  $('#heroTierBadge').textContent = tier.name;
  // Same tier rate the estimator, cart and checkout take off the order
  const discountEl = $('#bannerDiscount');
  if (discountEl) discountEl.textContent = `${Math.round(tier.discountRate * 100)}%`;
  $('#heroMemberGreeting').textContent = member.name;
  $('#heroLifetime').textContent = `Lifetime: ${fmt(member.lifetime)} pts`;

  // Count the balance up (or down after redeeming)
  const el = $('#heroPointsCount');
  const bannerPtsEl = $('#bannerPoints');
  const from = shownBalance ?? 0;
  const to = member.balance;
  shownBalance = to;
  if (reduceMotion || from === to) {
    el.textContent = `${fmt(to)} pts`;
    if (bannerPtsEl) bannerPtsEl.textContent = fmt(to);
    return;
  }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 700);
    const val = Math.round(from + (to - from) * (1 - (1 - t) ** 3));
    el.textContent = `${fmt(val)} pts`;
    if (bannerPtsEl) bannerPtsEl.textContent = fmt(val);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- progress to next tier ---------- */

function renderProgress(member, tier) {
  const tiers = REWARDS.tiers;
  const idx = tiers.indexOf(tier);
  const next = tiers[idx + 1];

  // Overall path progress: Crumb (0%) -> Loaf (50%) -> Crust (100%)
  let pathPct = 100;
  if (next) {
    const span = next.minPoints - tier.minPoints;
    const segPct = Math.min(1, Math.max(0, (member.lifetime - tier.minPoints) / span));
    const stepSize = 100 / (tiers.length - 1);
    pathPct = Math.round((idx + segPct) * stepSize);
    $('#progressHeading').textContent = `Progress to ${next.name} Tier`;
    $('#pointsToNextText').textContent = `${fmt(next.minPoints - member.lifetime)} points to ${next.name}`;
  } else {
    $('#progressHeading').textContent = `${tier.name} Tier`;
    $('#pointsToNextText').textContent = 'You’ve reached the top tier';
  }

  const fillEl = $('#tierProgressFill');
  if (fillEl) {
    fillEl.style.setProperty('--tier-fill', `${pathPct}%`);
    fillEl.style.width = `${pathPct}%`;
  }
  const markerEl = $('#tierPathMarker');
  if (markerEl) {
    markerEl.style.left = `${Math.min(92, Math.max(8, pathPct))}%`;
    markerEl.textContent = `You are here · ${fmt(member.balance)} pts`;
  }
  const pathEl = $('.tier-path');
  if (pathEl) {
    pathEl.setAttribute('aria-valuenow', String(pathPct));
    pathEl.querySelectorAll('.tier-path__node').forEach((node) => {
      const nodeTier = tiers.find((t) => t.id === node.dataset.tier);
      const reached = nodeTier ? member.lifetime >= nodeTier.minPoints : false;
      node.classList.toggle('is-reached', reached);
      node.classList.toggle('is-current', node.dataset.tier === tier.id);
    });
  }

  // Next points to expire: the oldest points still earned within the expiry window
  const oldest = member.history.filter((h) => h.points > 0).at(-1);
  if (oldest) {
    const expires = new Date(oldest.date);
    expires.setMonth(expires.getMonth() + REWARDS.pointsExpireMonths);
    $('#expiringPointsNote').textContent = `${fmt(oldest.points)} points expire on ${formatDate(expires.toISOString())}.`;
  } else {
    $('#expiringPointsNote').textContent = '';
  }
}

/* ---------- tier cards ---------- */

function renderTiers(member, current) {
  $('#tierCountLabel').textContent = REWARDS.tiers.length;
  $('#tiersGrid').innerHTML = REWARDS.tiers
    .map((t) => {
      const isCurrent = t.id === current.id;
      const locked = member.lifetime < t.minPoints;
      const threshold = t.minPoints === 0 ? 'Start earning on your first order' : `Unlock at ${fmt(t.minPoints)} Sweet Points`;
      return `
        <div class="col-12 col-md-4">
          <div class="tier-card tier-card--${t.id}${isCurrent ? ' is-current' : ''}${locked ? ' is-locked' : ''}">
            ${isCurrent ? '<span class="sticker sticker--terracotta sticker--sm tier-card__current-label">Current Tier</span>' : ''}
            <div class="tier-card__icon" aria-hidden="true">${TIER_ICONS[t.id] || ''}</div>
            <div class="tier-card__badge">${t.label}${locked ? ' · Locked' : ''}</div>
            <h3 class="tier-card__name">${t.name}</h3>
            <div class="tier-card__discount">${Math.round(t.discountRate * 100)}% off</div>
            <ul class="tier-card__perks">
              <li>Rs ${fmt(t.discountRate * 1000)} saved per Rs 1,000 order</li>
              ${t.perks.map((p) => `<li>${p}</li>`).join('')}
            </ul>
            <div class="tier-card__threshold">${threshold}</div>
          </div>
        </div>`;
    })
    .join('');
}

/* ---------- rewards catalogue ---------- */

const REWARD_ICONS = {
  'free-croissant': `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.6 13.11l5.79-3.21c1.89-1.05 4.79 1.78 3.71 3.71l-3.22 5.81C8.8 23.16.79 15.23 4.6 13.11z"/><path d="M10.5 9.5L12 2l4 3-1 5"/><path d="M14.5 13.5L22 12l-3-4-5 1"/></svg>`,
  'free-delivery': `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
  'free-cake': `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/><path d="M7 4h.01"/><path d="M12 4h.01"/><path d="M17 4h.01"/></svg>`,
};

function renderCatalog(member) {
  const themes = ['scallop-bubble--terracotta', 'scallop-bubble--plum', 'scallop-bubble--butter'];
  $('#redeemCatalog').innerHTML = REWARDS.redemptions
    .map((r, idx) => {
      const short = r.cost - member.balance;
      const pct = Math.min(100, Math.max(0, Math.round((member.balance / r.cost) * 100)));
      const theme = themes[idx % themes.length];
      const icon = REWARD_ICONS[r.id] || REWARD_ICONS['free-croissant'];
      return `
        <div class="col-12 col-md-4">
          <article class="scallop-bubble ${theme} h-100 text-center p-4">
            ${
              short <= 0
                ? `<span class="sticker sticker--sm mb-2">Ready to redeem</span>`
                : `<div class="redeem-progress mb-2">
                     <div class="redeem-progress__label">${fmt(short)} pts to go</div>
                     <div class="redeem-progress__track"><div class="redeem-progress__fill" style="width: ${pct}%;"></div></div>
                   </div>`
            }
            <div class="scallop-bubble__badge" style="width: 68px; height: 68px;">
              ${icon}
            </div>
            <div class="small text-uppercase fw-bold opacity-75" style="letter-spacing: 0.08em;">${r.category}</div>
            <h3 class="scallop-bubble__title fs-5 my-1">${r.title}</h3>
            <div class="fw-bold fs-5 mb-2">${fmt(r.cost)} pts</div>
            ${
              short > 0
                ? `<button type="button" class="pill-btn pill-btn--sm" disabled style="opacity: 0.75;">Need ${fmt(short)} pts</button>`
                : `<button type="button" class="pill-btn pill-btn--sm" data-redeem="${r.id}">Redeem +</button>`
            }
          </article>
        </div>`;
    })
    .join('');
}

/* ---------- points history ---------- */

function renderHistory(member) {
  const rows = member.history.filter((h) => historyFilter === 'all' || (historyFilter === 'earned' ? h.points > 0 : h.points < 0));
  $('#pointsHistoryTable tbody').innerHTML = rows.length
    ? rows
        .map(
          (h) => `
        <tr>
          <td>${formatDate(h.date)}</td>
          <td>${esc(h.label)}</td>
          <td class="text-end fw-bold ${h.points > 0 ? 'text-success' : 'text-terracotta'}">${h.points > 0 ? '+' : '−'}${fmt(h.points)} pts</td>
        </tr>`
        )
        .join('')
    : `<tr><td colspan="3" class="text-center small opacity-75 py-3">Nothing here yet.</td></tr>`;

  document.querySelectorAll('[data-history-filter]').forEach((b) => {
    const on = b.dataset.historyFilter === historyFilter;
    b.classList.toggle('pill-btn--outline', !on);
    b.setAttribute('aria-pressed', String(on));
  });
}

/* ---------- render everything ---------- */

function render() {
  const member = getMember();
  const tier = getTierForPoints(member.lifetime);
  renderHero(member, tier);
  renderProgress(member, tier);
  renderTiers(member, tier);
  renderCatalog(member);
  renderHistory(member);
}

/* ---------- events ---------- */

const modal = new bootstrap.Modal($('#redeemModal'));

$('#redeemCatalog').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-redeem]');
  if (!btn) return;
  pendingReward = REWARDS.redemptions.find((r) => r.id === btn.dataset.redeem);
  const member = getMember();
  $('#redeemModalTitle').textContent = `Redeem ${pendingReward.title}?`;
  $('#redeemModalBody').innerHTML = `This uses <strong>${fmt(pendingReward.cost)} Sweet Points</strong>. You’ll have ${fmt(member.balance - pendingReward.cost)} points left. Your tier stays the same.`;
  modal.show();
});

$('#redeemConfirmBtn').addEventListener('click', () => {
  if (pendingReward && redeemPoints(pendingReward)) render();
  pendingReward = null;
  modal.hide();
});

document.querySelectorAll('[data-history-filter]').forEach((b) =>
  b.addEventListener('click', () => {
    historyFilter = b.dataset.historyFilter;
    renderHistory(getMember());
  })
);

render();
