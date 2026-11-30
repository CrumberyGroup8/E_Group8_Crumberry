/**
 * Shop toolbar dropdowns (Menu, Cakes, Breads and the three dessert pages).
 *
 * Each page's HTML has a .shop-toolbar with a search field, filter chips
 * (.shop-chips) and a sort <select>. The page's own script (js/pages.js or
 * js/app.js) does the actual searching, filtering and sorting. This script only
 * changes how the controls look: the chips move into a Filter dropdown behind an
 * icon, and the select becomes a matching Sort dropdown. Clicking an option
 * clicks the original chip, or sets the select and fires "change", so the page
 * code runs exactly as before.
 */
(function () {
  const ICONS = {
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/></svg>',
    sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/></svg>',
    chevron: '<svg class="shop-dd__chevron" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg>',
  };

  let openDropdown = null;

  function close(dd, returnFocus) {
    if (!dd) return;
    dd.panel.hidden = true;
    dd.button.setAttribute('aria-expanded', 'false');
    if (returnFocus) dd.button.focus();
    if (openDropdown === dd) openDropdown = null;
  }

  function open(dd, viaKeyboard) {
    if (openDropdown && openDropdown !== dd) close(openDropdown);
    dd.panel.hidden = false;
    dd.button.setAttribute('aria-expanded', 'true');
    openDropdown = dd;
    // Keyboard users land on the current option; mouse users keep focus on the button
    if (viaKeyboard) {
      const current = dd.panel.querySelector('.is-active, .active, [aria-checked="true"]') || dd.panel.querySelector('button');
      if (current) current.focus();
    }
  }

  function makeDropdown(id, title, buttonHtml, ariaLabel) {
    const wrap = document.createElement('div');
    wrap.className = 'shop-dd';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shop-dd__btn';
    button.setAttribute('aria-haspopup', 'true');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-label', ariaLabel);
    button.innerHTML = buttonHtml;
    const panel = document.createElement('div');
    panel.className = 'shop-dd__panel';
    panel.id = id;
    panel.hidden = true;
    panel.innerHTML = `<p class="shop-dd__title">${title}</p>`;
    wrap.append(button, panel);
    const dd = { wrap, button, panel };
    // detail is 0 when the click came from the keyboard (Enter / Space)
    button.addEventListener('click', (e) => (panel.hidden ? open(dd, e.detail === 0) : close(dd)));
    return dd;
  }

  function enhance(toolbar, index) {
    const chips = toolbar.querySelector('.shop-chips');
    const select = toolbar.querySelector('.shop-sort select');
    const controls = document.createElement('div');
    controls.className = 'shop-controls';
    const syncers = [];

    if (chips && chips.children.length) {
      const dd = makeDropdown(`shopFilter${index}`, 'Filter',
        `${ICONS.filter}<span class="shop-dd__dot" hidden></span>${ICONS.chevron}`, 'Filter');
      dd.panel.appendChild(chips); // the page's own chip buttons, listeners and all
      const dot = dd.button.querySelector('.shop-dd__dot');
      const sync = () => {
        const all = Array.from(chips.querySelectorAll('.shop-chip'));
        const active = all.find((c) => c.classList.contains('is-active') || c.classList.contains('active')) || all[0];
        const filtered = active && active !== all[0];
        const label = active ? active.textContent.replace(/\s+/g, ' ').trim() : '';
        dot.hidden = !filtered;
        dd.button.setAttribute('aria-label', `Filter: ${label}`);
        dd.button.title = `Filter: ${label}`;
      };
      // Page code updates the chips' classes on click; read them afterwards
      chips.addEventListener('click', (e) => {
        if (!e.target.closest('.shop-chip')) return;
        const viaKeyboard = e.detail === 0;
        setTimeout(() => {
          sync();
          close(dd, viaKeyboard);
        });
      });
      controls.appendChild(dd.wrap);
      syncers.push(sync);
    }

    if (select) {
      const dd = makeDropdown(`shopSort${index}`, 'Sort by',
        `${ICONS.sort}<span class="shop-dd__label"></span>${ICONS.chevron}`, 'Sort');
      const list = document.createElement('div');
      list.setAttribute('role', 'menu');
      Array.from(select.options).forEach((option) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'shop-dd__option';
        item.setAttribute('role', 'menuitemradio');
        item.dataset.value = option.value;
        item.textContent = option.textContent.replace(/^Sort:\s*/, '');
        item.addEventListener('click', (e) => {
          select.value = option.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          sync();
          close(dd, e.detail === 0);
        });
        list.appendChild(item);
      });
      dd.panel.appendChild(list);
      const label = dd.button.querySelector('.shop-dd__label');
      const sync = () => {
        const chosen = select.options[select.selectedIndex];
        const text = chosen ? chosen.textContent.replace(/^Sort:\s*/, '') : '';
        label.textContent = text;
        dd.button.setAttribute('aria-label', `Sort: ${text}`);
        list.querySelectorAll('.shop-dd__option').forEach((item) => {
          item.setAttribute('aria-checked', String(item.dataset.value === select.value));
        });
      };
      controls.appendChild(dd.wrap);
      syncers.push(sync);
    }

    toolbar.appendChild(controls);
    toolbar.classList.add('is-enhanced');
    const syncAll = () => syncers.forEach((fn) => fn());
    syncAll();
    return syncAll;
  }

  const syncs = Array.from(document.querySelectorAll('.shop-toolbar')).map(enhance);
  if (!syncs.length) return;

  // "Show all" / reset buttons change the chips and select from page code; keep the buttons in step
  document.addEventListener('click', (e) => {
    if (openDropdown && !openDropdown.wrap.contains(e.target)) close(openDropdown);
    setTimeout(() => syncs.forEach((fn) => fn()));
  });

  document.addEventListener('keydown', (e) => {
    if (!openDropdown) return;
    if (e.key === 'Escape') {
      close(openDropdown, true);
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const items = Array.from(openDropdown.panel.querySelectorAll('button'));
      const i = items.indexOf(document.activeElement);
      const next = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
      if (next) {
        e.preventDefault();
        next.focus();
      }
    }
  });
})();
