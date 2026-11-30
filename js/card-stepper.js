/**
 * Quantity stepper on product cards (Menu, Cakes, Breads and the dessert pages).
 *
 * A card's round add-to-cart icon turns into  [ − qty + ]  once the item is in
 * the cart. "+" adds one more; "−" takes one away, and at 1 it removes the item,
 * so the card goes back to the add-to-cart icon.
 *
 * Quantities come from the shared cart (js/shared-cart.js), so cards stay right
 * when the cart drawer, the Details popup or another tab changes the cart.
 * Each page says how to change its cart through window.CrumberyCardActions:
 *   { add(id), change(id, delta) }   (js/pages.js for bakery, js/app.js for desserts)
 */
(function () {
  const qtyOf = (id) => {
    const item = window.CrumberyCart ? window.CrumberyCart.find(id) : null;
    return item ? Number(item.qty) || 0 : 0;
  };

  function nameOf(addBtn) {
    return (addBtn.getAttribute('aria-label') || '').replace(/^Add\s+/, '').replace(/\s+to cart$/, '');
  }

  function stepperFor(actions, addBtn) {
    let stepper = actions.querySelector('.bc-qty');
    if (stepper) return stepper;
    const name = nameOf(addBtn);
    stepper = document.createElement('div');
    stepper.className = 'bc-qty';
    stepper.dataset.id = addBtn.dataset.addCart;
    stepper.setAttribute('role', 'group');
    stepper.setAttribute('aria-label', `${name} in your cart`);
    stepper.hidden = true;
    stepper.innerHTML = `
      <button type="button" class="bc-qty__btn" data-qty-step="-1" aria-label="Remove one ${name}">&minus;</button>
      <span class="bc-qty__num" aria-live="polite">0</span>
      <button type="button" class="bc-qty__btn" data-qty-step="1" aria-label="Add one more ${name}">+</button>`;
    actions.appendChild(stepper);
    return stepper;
  }

  function sync() {
    const focused = document.activeElement;
    document.querySelectorAll('.bc-card-actions').forEach((actions) => {
      const addBtn = actions.querySelector('[data-add-cart]');
      if (!addBtn) return;
      const stepper = stepperFor(actions, addBtn);
      const qty = qtyOf(addBtn.dataset.addCart);
      const inCart = qty > 0;
      const num = stepper.querySelector('.bc-qty__num');
      if (num.textContent !== String(qty)) num.textContent = String(qty);
      if (stepper.hidden === inCart) stepper.hidden = !inCart;
      if (addBtn.hidden !== inCart) addBtn.hidden = inCart;

      // Keep keyboard focus on the card when one control swaps for the other
      if (inCart && focused === addBtn) stepper.querySelector('[data-qty-step="1"]').focus();
      if (!inCart && stepper.contains(focused)) addBtn.focus();
    });
  }

  document.addEventListener('click', (event) => {
    const step = event.target.closest('[data-qty-step]');
    if (!step) return;
    const stepper = step.closest('.bc-qty');
    const actions = window.CrumberyCardActions;
    if (!stepper || !actions) return;
    actions.change(stepper.dataset.id, Number(step.dataset.qtyStep));
    sync();
  });

  // Page code adds the item on the icon's own click; show the stepper right after
  document.addEventListener('click', (event) => {
    if (event.target.closest('.bc-card-actions [data-add-cart]')) setTimeout(sync);
  });

  window.addEventListener('crumbery:cart', sync);
  window.addEventListener('storage', sync);

  // Grids re-render when filtering, searching or sorting; give new cards their stepper
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    setTimeout(() => {
      queued = false;
      sync();
    });
  }).observe(document.body, { childList: true, subtree: true });

  sync();
})();
