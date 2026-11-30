/**
 * Scroll reveal, shared by every page.
 *
 * As a block scrolls into view it rises and fades in, then the things grouped
 * inside it (product cards, list items, tiles, rows…) follow one after another.
 *
 * What gets revealed:
 *   - anything marked .reveal-on-scroll in the HTML (studio, rewards, estimate)
 *   - every <section> in <main>, except the page hero (it has its own entry
 *     animation in css/theme.css) and sections inside another revealed block
 *
 * Groups are found when a block comes into view, so cards that JavaScript renders
 * after the page loads are included. Once a block has finished revealing, its
 * reveal classes are removed so the cards' own hover transitions work as before.
 *
 * Static pages load this as a normal script; js/layout.js imports it.
 */
(function () {
  if (window.CrumberyReveal) return;

  const HERO = 'main > section:first-child, .about-hero, .bc-hero-wrap, .page-hero-banner, .hero';
  const STAGGER_MS = 70;
  const MAX_STAGGERED = 10; // later items share the last delay so long lists don't drag
  const SKIP_GROUP = 'form, select, nav, table, thead, tbody, tr, .modal, .offcanvas, svg';

  function targets() {
    const marked = Array.from(document.querySelectorAll('.reveal-on-scroll'));
    const sections = Array.from(document.querySelectorAll('main section')).filter((el) => !el.matches(HERO));
    const all = Array.from(new Set([...marked, ...sections]));
    // A section inside another revealed block moves with its parent
    return all.filter((el) => !all.some((other) => other !== el && other.contains(el)));
  }

  /** Same-looking siblings: at least 2 children with the same tag and first class. */
  function isGroup(el) {
    if (el.matches(SKIP_GROUP)) return false;
    const kids = Array.from(el.children).filter((k) => !k.matches('script, template, style, [hidden]'));
    if (kids.length < 2) return false;
    const key = (k) => `${k.tagName}.${k.classList[0] || ''}`;
    const first = key(kids[0]);
    const same = kids.filter((k) => key(k) === first).length;
    return same >= 2 && same / kids.length >= 0.75;
  }

  /** The outermost groups inside a block (a group's own sub-groups are left alone). */
  function findGroups(block) {
    const groups = [];
    const walk = (el) => {
      for (const child of el.children) {
        if (child.matches(SKIP_GROUP)) continue;
        if (isGroup(child)) groups.push(child);
        else walk(child);
      }
    };
    if (isGroup(block)) groups.push(block);
    else walk(block);
    return groups;
  }

  function prepareGroups(block) {
    findGroups(block).forEach((group) => {
      group.classList.add('reveal-group');
      Array.from(group.children).forEach((item, i) => {
        item.style.setProperty('--reveal-delay', `${Math.min(i, MAX_STAGGERED) * STAGGER_MS + 120}ms`);
      });
    });
  }

  function finish(block) {
    block.classList.add('reveal-done');
    block.querySelectorAll('.reveal-group').forEach((group) => {
      group.classList.remove('reveal-group');
      Array.from(group.children).forEach((item) => item.style.removeProperty('--reveal-delay'));
    });
  }

  function show(block) {
    prepareGroups(block);
    void block.offsetHeight; // start from the hidden state so the transition runs
    block.classList.add('is-visible');
    const groups = block.querySelectorAll('.reveal-group');
    const longest = Math.min(Math.max(0, ...Array.from(groups, (g) => g.children.length)), MAX_STAGGERED + 1);
    setTimeout(() => finish(block), 800 + longest * STAGGER_MS + 200);
  }

  function init() {
    const blocks = targets().filter((el) => !el.classList.contains('is-visible'));
    blocks.forEach((el) => el.classList.add('reveal-on-scroll'));
    if (!blocks.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      blocks.forEach((el) => el.classList.add('is-visible', 'reveal-done'));
      return;
    }

    document.documentElement.classList.add('js-reveal');

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        show(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });

    blocks.forEach((el) => observer.observe(el));

    // Printing shows everything
    window.addEventListener('beforeprint', () => blocks.forEach((el) => {
      el.classList.add('is-visible');
      finish(el);
    }));
  }

  window.CrumberyReveal = { init };
  init();
})();
