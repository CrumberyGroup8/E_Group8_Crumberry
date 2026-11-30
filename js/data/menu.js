/**
 * Estimator menu, built from the same catalogs the shop pages use so names,
 * prices and photos always match:
 *   - js/data_bakery.js  (window.BAKERY_PRODUCTS)      → Menu / Cakes / Breads pages
 *   - js/data.js         (window.CRUMBERY_*_DESSERTS)  → the three Dessert pages
 * Both files must be loaded as classic scripts before this module.
 * All prices are in PKR.
 */

const bakery = window.BAKERY_PRODUCTS || [];
const traditional = window.CRUMBERY_DESSERTS || [];
const world = window.CRUMBERY_WORLD_DESSERTS || [];
const glutenFree = window.CRUMBERY_GLUTEN_FREE_DESSERTS || [];

/** Category names shown in the estimator, in display order. */
export const MENU_CATEGORIES = ['Cakes', 'Breads', 'Pastries', 'Traditional Sweets', 'World Desserts', 'Gluten-Free'];

const BAKERY_CATEGORY = { cakes: 'Cakes', breads: 'Breads', pastries: 'Pastries', treats: 'Pastries' };
const PREP_MINUTES = { Cakes: 30, Breads: 20, Pastries: 15 };

let rank = 0;

const bakeryItems = bakery.map((p) => {
  const category = BAKERY_CATEGORY[p.category] || 'Pastries';
  return {
    id: p.id,
    name: p.name,
    category,
    price: p.price,
    prepMinutes: PREP_MINUTES[category],
    popular: p.showOnMenu ? rank++ : 100 + rank++,
    badge: '',
    image: p.image,
    description: p.description,
    ingredients: p.categoryLabel || category,
    allergens: (p.allergens || []).join(', ') || 'None listed',
  };
});

const dessertItem = (category) => (d) => ({
  id: d.id,
  name: d.name,
  category,
  price: d.defaultPricePkr,
  prepMinutes: 10,
  popular: 200 + rank++,
  badge: d.glutenFree && category !== 'Gluten-Free' ? 'Gluten-free' : '',
  image: d.image,
  description: d.description,
  ingredients: [d.serving, d.dietary].filter(Boolean).join(' · '),
  allergens: d.glutenFree ? 'Gluten-free · ask us about nuts and dairy' : 'Contains wheat (gluten) · ask us about nuts and dairy',
});

export const MENU_ITEMS = [
  ...bakeryItems,
  ...traditional.map(dessertItem('Traditional Sweets')),
  ...world.map(dessertItem('World Desserts')),
  ...glutenFree.map(dessertItem('Gluten-Free')),
];
