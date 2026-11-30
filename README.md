# Crumbery

## Theme
Theme #20: Home Bakery

## Links
- Live Website: https://username.github.io/...
- Google Form: https://forms.gle/...


## Contribution Table
| Name | Roll No | Pages Built | Features Built |
|------|---------|-------------|----------------|
| Mian Muhammad Hashir | 26I-3278 | Home, About, Contact | Mobile hamburger navigation, contact form validation and success message |
| Muhammad Fahad | 26I-3224 | Menu, Cakes, Breads | Product cards from JavaScript data, search, category filters, sorting, add to cart |
| Arooj Fatima | 26I-3243 | Pakistani Sweets, World Desserts, Gluten-Free | Continent filter, gluten-free product filtering, product cards, add to cart |
| Imaan Asghar | 26I-3282 | Custom Orders, Rewards and Estimate | Customization of everything, Daily rewards, and overall estimation |
| Tayyab Nisar | 26I-3218 | Cart, Payment, Login / Logout | Cart quantity and totals, promo codes, demo checkout, demo login/sign-up with browser storage |

## Cake Studio, Rewards and Estimator (Imaan Asghar)

### Pages
1. **Cake Studio** (`studio.html`): interactive 3D cake customiser built with pure CSS 3D transforms.
2. **Sweet Rewards** (`rewards.html`): points balance, tier progress, membership tiers, reward redemptions, a monthly game and points history (no sign-in needed).
3. **Delivery & Bill Estimator** (`estimate.html`): menu browser, delivery/pickup selector, schedule and ETA calculator, and instant bill estimate.

### How to run locally
These pages use ES modules, which do not load over `file://`. Open the folder in VS Code, install the **Live Server** extension, then right-click `studio.html` and choose **Open with Live Server**.

### Tech used
- HTML5, CSS3, vanilla JavaScript (ES modules)
- Bootstrap 5.3 (grid, modals, offcanvas, accordion)
- Google Fonts (`Bricolage Grotesque`, `Bagel Fat One`, `Gluten`, `DM Sans`)
- Pure CSS 3D transforms (`perspective`, `preserve-3d`, `rotateX/Y`, `translateZ`) for the cake viewer

### Files
```
studio.html, rewards.html, estimate.html
css/tokens.css, css/components.css, css/pages/{hero,studio,rewards,estimate}.css
js/config.js, format.js, store.js, layout.js, studio.js, hero-cake.js, rewards.js, estimate.js
js/data/menu.js, js/cake/{cake3d,pricing}.js
assets/images/
```

### How the 3D cake works
The cake in `js/cake/cake3d.js` is built from DOM elements inside a `perspective: 1100px` viewport using `transform-style: preserve-3d`. Round layers use 32 angled facets arranged in a cylinder, square layers use 8 half-faces, and each facet computes directional shading every frame. Layers separate smoothly along the Y axis, and cutting a slice hides one quarter of the facets and masks the discs with `conic-gradient`.

### Image credits
All product photography is served from local files in `assets/images/`.
