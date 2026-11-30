/**
 * Crumbery shared cart: one cart for every page.
 *
 * Stored in localStorage under "crumbery_cart" (the key the cart and checkout
 * pages already used). Each entry describes itself so any page can show it,
 * even if the product comes from another page's catalogue:
 *   { id, name, price, image, qty }
 * `image` is stored relative to the site root (e.g. "images/croissant.jpg");
 * use CrumberyCart.img() to get the right path for the current page.
 *
 * Every write fires a "crumbery:cart" event on window so headers and drawers
 * can refresh; other tabs get the normal "storage" event.
 */
window.CrumberyCart = (function () {
  const KEY = 'crumbery_cart';
  const inPages = /\/pages\//.test(window.location.pathname);

  // Photos now live in images/ (earlier: assets/images/, assets/, images/); carts saved
  // before the move still hold the old paths, so they are mapped here.
  const RENAMED = {
    'imagescardamom-knot.jpg.jpg': 'cardamom-knot.jpg',
    'imagescroissant.jpg.jpg': 'cultured-butter-croissant.jpg',
    'imageshoney-fig-galette.jpg.jpg': 'honey-fig-galette.jpg',
    'imageskouign-amann.jpg.jpg': 'kouign-amann.jpg',
    'imagesmorning-tasting-box.jpg.jpg': 'morning-tasting-box.jpg',
  };

  function rootPath(path) {
    const root = String(path || '').replace(/^(\.\.\/)+/, '').replace(/^\.\//, '');
    const old = root.match(/^(?:assets\/images|images|assets)\/([^/]+)$/);
    if (old) return 'images/' + (RENAMED[old[1]] || old[1]);
    return root;
  }

  function img(path) {
    const root = rootPath(path);
    if (!root || /^(https?:|data:)/.test(root)) return root;
    return (inPages ? '../' : '') + root;
  }

  function read() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((item) => ({
          ...item,
          qty: Number(item.qty != null ? item.qty : item.quantity) || 0,
        }))
        .filter((item) => item && typeof item.id === 'string' && item.qty > 0);
    } catch (error) {
      return [];
    }
  }

  function write(items) {
    const clean = (items || [])
      .filter((item) => item && item.id && Number(item.qty) > 0)
      .map((item) => {
        const out = { id: item.id, qty: Number(item.qty) };
        if (item.name) out.name = item.name;
        if (item.price != null) out.price = Number(item.price);
        if (item.image) out.image = rootPath(item.image);
        return out;
      });
    try {
      window.localStorage.setItem(KEY, JSON.stringify(clean));
    } catch (error) {
      // private mode or quota: keep working without saving
    }
    window.dispatchEvent(new CustomEvent('crumbery:cart', { detail: clean }));
  }

  function add(product, qty) {
    const items = read();
    const existing = items.find((item) => item.id === product.id);
    if (existing) {
      existing.qty += qty || 1;
      if (product.price != null) existing.price = product.price;
    } else {
      items.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty: qty || 1 });
    }
    write(items);
  }

  function find(id) {
    return read().find((item) => item.id === id) || null;
  }

  function count() {
    return read().reduce((sum, item) => sum + item.qty, 0);
  }

  return { KEY, read, write, add, find, count, img, rootPath };
})();
