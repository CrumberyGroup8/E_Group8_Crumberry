/**
 * Smart sticky header, shared by every page.
 *
 * Once the page scrolls past the header, the nav (.site-nav) is pinned to the
 * top of the window. It slides away while the visitor scrolls down to read, and
 * slides back as soon as they scroll up, so they never have to scroll all the
 * way to the top to reach the menu. Back at the top it returns to its normal place.
 *
 * Static pages load this as a normal script after the header markup, so it starts
 * by itself. js/layout.js (studio, rewards, estimate) renders its header first and
 * then calls window.CrumberyStickyHeader.init().
 */
(function () {
  const UP_TOLERANCE = 6;   // px of upward scroll before the header comes back
  const DOWN_TOLERANCE = 12; // px of downward scroll before it hides again

  function init() {
    const nav = document.querySelector('.site-nav');
    if (!nav || nav.dataset.sticky === 'on') return;
    nav.dataset.sticky = 'on';

    // Holds the nav's space in the page while it is pinned, so nothing jumps
    const spacer = document.createElement('div');
    spacer.className = 'site-nav-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    nav.parentNode.insertBefore(spacer, nav);

    let pinned = false;
    let hidden = false;
    let lastY = window.scrollY;
    let travel = 0; // distance scrolled in the current direction

    // Line the pinned bar's content up with the page container it came from
    function alignToSpacer() {
      const rect = spacer.getBoundingClientRect();
      nav.style.paddingLeft = `${Math.max(rect.left, 16)}px`;
      nav.style.paddingRight = `${Math.max(document.documentElement.clientWidth - rect.right, 16)}px`;
    }

    function pin(startHidden) {
      spacer.style.height = `${nav.offsetHeight}px`;
      alignToSpacer();
      nav.classList.add('is-pinned');
      // Appearing mid-page while scrolling down: start tucked away, no slide
      setHidden(startHidden, true);
      pinned = true;
    }

    function unpin() {
      nav.classList.remove('is-pinned', 'is-hidden', 'no-transition');
      nav.style.paddingLeft = '';
      nav.style.paddingRight = '';
      spacer.style.height = '';
      pinned = false;
      hidden = false;
    }

    function setHidden(value, instant) {
      // Never hide while the visitor is using the header (keyboard focus or open drawer)
      if (value && (nav.contains(document.activeElement) || document.body.style.overflow === 'hidden')) value = false;
      nav.classList.toggle('no-transition', Boolean(instant));
      nav.classList.toggle('is-hidden', value);
      if (instant) {
        void nav.offsetHeight; // apply the jump before transitions come back
        nav.classList.remove('no-transition');
      }
      hidden = value;
    }

    function update() {
      const y = Math.max(window.scrollY, 0);
      const dy = y - lastY;
      lastY = y;

      // Where the nav sits in the page when it is not pinned
      const home = (pinned ? spacer : nav).getBoundingClientRect().top + y;

      if (y <= home) {
        if (pinned) unpin();
        return;
      }
      if (!pinned) {
        // Only pin once the nav has fully left the screen; then it waits for an upward scroll
        if (y > home + nav.offsetHeight) pin(true);
        return;
      }

      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (travel > DOWN_TOLERANCE && !hidden) setHidden(true);
      else if (travel < -UP_TOLERANCE && hidden) setHidden(false);
    }

    // Browsers already send at most one scroll event per frame, and update() is cheap
    window.addEventListener('scroll', update, { passive: true });

    window.addEventListener('resize', () => {
      if (pinned) {
        spacer.style.height = `${nav.offsetHeight}px`;
        alignToSpacer();
      }
    });

    // Tabbing into the header brings it back
    nav.addEventListener('focusin', () => {
      if (hidden) setHidden(false);
    });

    update();
  }

  window.CrumberyStickyHeader = { init };
  init();
})();
