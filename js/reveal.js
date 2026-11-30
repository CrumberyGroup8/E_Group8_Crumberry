/**
 * Scroll reveal for pages that do not load js/layout.js.
 * Same behaviour as initScrollReveal() in layout.js (studio/rewards/estimate):
 * sections fade up into place as they scroll into view.
 *
 * Member pages don't carry the .reveal-on-scroll class in their HTML, so every
 * <section> in <main> after the hero is marked here. The hero itself gets the
 * one-time page-entry animation from css/theme.css instead.
 */
(function () {
  const sections = Array.from(document.querySelectorAll('main section'));
  const hero = sections[0];
  const targets = sections.filter((el) => el !== hero && !el.closest('.reveal-on-scroll'));
  targets.forEach((el) => el.classList.add('reveal-on-scroll'));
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
})();
