# Crumbery

## Theme
Theme #20: Home Bakery

## Links
- Live Website: https://username.github.io/...
- Google Form: https://forms.gle/...

## Feature Table
| Feature | Category | Page | Member |
|---------|----------|------|--------|
| Product cards rendered from JavaScript data | Data & Display | Menu | Muhammad Fahad |
| Continent-based dessert cards | Data & Display | World Desserts | Arooj Fatima |
| Contact form with validation and success message | Forms & Input | Contact | Mian Muhammad Hashir |
| Custom order form with validation and review summary | Forms & Input | Custom Orders | Imaan Asghar |
| Login / sign-up forms with validation | Forms & Input | Login / Logout | Tayyab Nisar |
| Cart count persists using browser storage | State & Memory | Cart | Tayyab Nisar |
| Demo login session persists using browser storage | State & Memory | Login / Logout | Tayyab Nisar |
| Search, category filters and sorting | Interaction | Menu | Muhammad Fahad |
| Continent filter buttons | Interaction | World Desserts | Arooj Fatima |
| Allergen filters ("No nuts", "No egg", "No dairy") | Interaction | Allergy Info | Imaan Asghar |
| Mobile hamburger navigation | Interaction | Home | Mian Muhammad Hashir |
| Quantity totals and subtotal calculation | Logic & Calculation | Cart | Tayyab Nisar |
| Promo codes (MITHAI10, WELCOME200) and checkout total | Logic & Calculation | Cart | Tayyab Nisar |
| Cake options (shape, size, layers, sponge, filling, finish, colour, toppings, dietary) rendered from config | Data & Display | Cake Studio | Imaan Asghar |
| Pure CSS 3D cake: drag to turn, open layers, tap a layer to change its sponge, cut a slice, keyboard controls | Interaction | Cake Studio | Imaan Asghar |
| Live cake price breakdown, notice period and Sweet Points preview at the member's tier rate | Logic & Calculation | Cake Studio | Imaan Asghar |
| Cake message with 24-character limit and counter, delivery date chips, plus notes | Forms & Input | Cake Studio | Imaan Asghar |
| Cake draft and saved designs (with canvas thumbnails) kept between visits; custom cake sent to the estimator | State & Memory | Cake Studio | Imaan Asghar |
| Points balance, lifetime points, tier badge and count-up animation | Data & Display | Rewards | Imaan Asghar |
| Tier based on lifetime points, so redeeming never lowers it; progress to next tier and points expiry | Logic & Calculation | Rewards | Imaan Asghar |
| Redeem confirmation, history filters (All / Earned / Redeemed), monthly oven game and FAQ accordion | Interaction | Rewards | Imaan Asghar |
| Points balance, tier and history kept between visits and shared with the estimator | State & Memory | Rewards | Imaan Asghar |
| Menu filtering, search, sorting, product details modal and recently viewed items | Data & Display | Estimator | Imaan Asghar |
| Delivery/pickup toggle, GPS or sector distance, sector map, address and schedule inputs | Forms & Input | Estimator | Imaan Asghar |
| PKR bill with tier discount, distance-based delivery fee, tax, peak-hour ETA range and points earned | Logic & Calculation | Estimator | Imaan Asghar |
| Earliest delivery respects cake notice (3 days, 5 for gluten-free or sugar-free), the 2 PM same-day cut-off and 9 AM – 9 PM hours | Logic & Calculation | Estimator | Imaan Asghar |
| Same-day cut-off countdown timer | Interaction | Estimator | Imaan Asghar |
| Estimate items and recently viewed items restored after reload | State & Memory | Estimator | Imaan Asghar |
| Responsive layout, semantic HTML, alt text and keyboard focus | Responsive & Accessible | All Pages | All Members |

## Contribution Table
| Name | Roll No | Pages Built | Features Built |
|------|---------|-------------|----------------|
| Mian Muhammad Hashir | 26I-3278 | Home, About, Contact | Mobile hamburger navigation, contact form validation and success message |
| Muhammad Fahad | 26I-3224 | Menu, Cakes, Breads | Product cards from JavaScript data, search, category filters, sorting, add to cart |
| Arooj Fatima | 26I-3243 | Pakistani Sweets, World Desserts, Gluten-Free | Continent filter, gluten-free product filtering, product cards, add to cart |
| Imaan Asghar | 26I-3282 | Allergy Info, Custom Orders, Events | Allergen filters, custom order form with validation and review summary |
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
