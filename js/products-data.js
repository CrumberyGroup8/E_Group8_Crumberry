/* ==========================================================================
   Crumbery Home Bakery — Shared Product Catalog
   All prices are in Pakistani Rupees (PKR / Rs.).
   ========================================================================== */

const CRUMBERY_PRODUCTS = [
  {
    id: 'country-sourdough',
    name: 'Country Sourdough Boule',
    category: 'Artisan Breads',
    price: 1200,
    image: '../assets/images/sourdough-loaves.jpg',
    description: '36-hour slow-fermented organic sourdough with a crisp blistered crust.'
  },
  {
    id: 'garlic-focaccia',
    name: 'Roasted Garlic & Rosemary Focaccia',
    category: 'Artisan Breads',
    price: 850,
    image: '../assets/images/sourdough-loaves.jpg',
    description: 'Olive oil hearth focaccia topped with roasted garlic cloves and sea salt.'
  },
  {
    id: 'cinnamon-rolls',
    name: 'Brown Butter Cinnamon Rolls (Box of 4)',
    category: 'Morning Pastries',
    price: 1400,
    image: '../assets/images/morning-pastries.jpg',
    description: 'Warm pillowy brioche rolls swirled with cinnamon sugar and vanilla glaze.'
  },
  {
    id: 'cardamom-knots',
    name: 'Cardamom & Vanilla Brioche Knots (Box of 4)',
    category: 'Morning Pastries',
    price: 1250,
    image: '../assets/images/morning-pastries.jpg',
    description: 'Hand-twisted cardamom knots finished with pearl sugar.'
  },
  {
    id: 'tahini-cookies',
    name: 'Salted Tahini Chocolate Chunk Cookies (6-Pack)',
    category: 'Cookies & Treats',
    price: 1100,
    image: '../assets/images/cookies-treats.jpg',
    description: 'Soft-centered bakery cookies with dark chocolate chunks and sea salt.'
  },
  {
    id: 'pistachio-financiers',
    name: 'Roasted Pistachio Financier (3 pc)',
    category: 'Cookies & Treats',
    price: 890,
    image: '../assets/images/cookies-treats.jpg',
    description: 'Nutty almond-flour tea cakes topped with roasted pistachios.'
  },
  {
    id: 'basque-cheesecake',
    name: 'Burnt Basque Cheesecake (7")',
    category: 'Whole Cakes',
    price: 3800,
    image: '../assets/images/artisan-cakes.jpg',
    description: 'Caramelised crustless vanilla cheesecake with fresh figs and thyme.'
  },
  {
    id: 'lemon-olive-cake',
    name: 'Meyer Lemon Olive Oil Cake (8-Inch)',
    category: 'Whole Cakes',
    price: 2800,
    image: '../assets/images/artisan-cakes.jpg',
    description: 'Bright citrus sponge baked with cold-pressed olive oil.'
  }
];

/**
 * Look up a single bakery product from the shared catalog by its ID.
 */
function findProductById(productId) {
  for (let i = 0; i < CRUMBERY_PRODUCTS.length; i += 1) {
    if (CRUMBERY_PRODUCTS[i].id === productId) {
      return CRUMBERY_PRODUCTS[i];
    }
  }
  // Items added on other pages (menu, desserts, home) carry their own details in the shared cart
  if (window.CrumberyCart) {
    const entry = window.CrumberyCart.find(productId);
    if (entry && entry.name && entry.price != null) {
      return { id: entry.id, name: entry.name, price: entry.price, image: window.CrumberyCart.img(entry.image), description: '' };
    }
  }
  return null;
}
