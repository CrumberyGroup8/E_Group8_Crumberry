/**
 * Crumbery site footer, the same on every page (the design from rewards.html).
 * Pages put <div id="siteFooterSlot"></div> where the footer goes and load this
 * script; js/layout.js imports it for studio/rewards/estimate. Styles live in
 * css/footer.css, so the footer needs no Bootstrap.
 */
(function () {
  function rootPath() {
    return /\/pages\//.test(window.location.pathname) ? '../' : '';
  }

  function markup(root) {
    const year = new Date().getFullYear();
    return `
    <footer class="cb-footer">
      <div class="cb-footer__inner">
        <div class="cb-footer__signup">
          <span class="cb-footer__sticker">fresh from our oven</span>
          <h2 class="cb-footer__title">Subscribe for seasonal drops</h2>
          <form class="cb-footer__newsletter" id="footerNewsletterForm" novalidate>
            <label for="newsletterEmail" class="cb-footer__sr">Email address</label>
            <input id="newsletterEmail" type="email" placeholder="you@example.com" required>
            <button type="submit" class="cb-footer__join">
              Join <span class="cb-footer__arrow" aria-hidden="true">&rarr;</span>
            </button>
          </form>
          <p class="cb-footer__feedback" id="newsletterFeedback" aria-live="polite"></p>
        </div>

        <div class="cb-footer__grid">
          <div>
            <span class="cb-footer__wordmark">crumbery</span>
            <p class="cb-footer__muted">Homemade cakes, artisan loaves, and flaky pastries baked daily in Islamabad.</p>
          </div>
          <div>
            <h3 class="cb-footer__heading">Pages</h3>
            <ul class="cb-footer__links">
              <li><a href="${root}pages/menu.html">Menu</a></li>
              <li><a href="${root}pages/traditional-sweets.html">Desserts</a></li>
              <li><a href="${root}pages/studio.html">Cake Studio</a></li>
              <li><a href="${root}pages/rewards.html">Sweet Rewards</a></li>
              <li><a href="${root}pages/estimate.html">Delivery</a></li>
              <li><a href="${root}pages/about.html">About</a></li>
            </ul>
          </div>
          <div id="contact">
            <h3 class="cb-footer__heading">Islamabad Bakery</h3>
            <p class="cb-footer__muted">
              Shop 12, F-7 Markaz (Jinnah Super), Islamabad<br>
              +92 51 265 4321 &bull; 9:00 AM – 9:00 PM daily
            </p>
            <div class="cb-footer__social">
              <a href="#top" class="cb-footer__circle" aria-label="Instagram">IG</a>
              <a href="#top" class="cb-footer__circle" aria-label="Facebook">FB</a>
              <a href="#top" class="cb-footer__circle" aria-label="WhatsApp">WA</a>
            </div>
          </div>
        </div>

        <div class="cb-footer__bottom">
          <span>&copy; ${year} Crumbery Bakery Islamabad. All prices in PKR. Some product photos are AI-generated.</span>
          <div class="cb-footer__bottom-links">
            <a href="${root}pages/about.html">About Us</a>
            <a href="#contact">Contact</a>
            <a href="mailto:hello@crumbery.pk">hello@crumbery.pk</a>
            <a href="tel:+92512654321">+92 51 265 4321</a>
          </div>
        </div>
      </div>
    </footer>`;
  }

  function render(target) {
    if (!target) return;
    target.innerHTML = markup(rootPath());

    const form = target.querySelector('#footerNewsletterForm');
    const input = target.querySelector('#newsletterEmail');
    const feedback = target.querySelector('#newsletterFeedback');
    if (!form) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.textContent = 'Please enter a valid email address.';
        return;
      }
      feedback.textContent = 'Thanks! ' + email + ' is subscribed for Islamabad bake drops.';
      input.value = '';
    });
  }

  window.CrumberyFooter = { render: render };

  // Classic-script pages: fill the slot as soon as the page is parsed
  function autoRender() {
    const slot = document.getElementById('siteFooterSlot');
    if (slot && !slot.firstChild) render(slot);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoRender);
  } else {
    autoRender();
  }
})();
