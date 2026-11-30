/**
 * Home page: "Add to cart" on the featured pastry cards.
 * Adds to the site-wide cart (js/shared-cart.js); the header Cart count updates.
 */
(function () {
  if (!window.CrumberyCart) return;
  document.querySelectorAll('[data-cb-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.CrumberyCart.add({
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: Number(btn.dataset.price),
        image: btn.dataset.image,
      });
      const label = btn.textContent;
      btn.classList.add('is-added');
      btn.textContent = 'Added ✓';
      btn.disabled = true;
      setTimeout(() => {
        btn.classList.remove('is-added');
        btn.textContent = label;
        btn.disabled = false;
      }, 1100);
    });
  });
})();
