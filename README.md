# Crumbery

## Theme
Theme #20: Home Bakery

## Links
- Live Website: https://imaanasghar.github.io/crumbery/
- Google Form: https://forms.gle/...

## About the Website
Crumbery is a home bakery in F-7 Markaz, Islamabad. The website lets customers browse the menu and desserts, design a custom cake, collect reward points, estimate a delivery bill and place an order. All prices are in PKR.

<table>
  <thead>
    <tr><th>Built by</th><th>Page</th><th>File</th></tr>
  </thead>
  <tbody>
    <tr><td rowspan="2"><strong>Mian Muhammad Hashir</strong></td><td>Home</td><td><code>index.html</code></td></tr>
    <tr><td>About</td><td><code>pages/about.html</code></td></tr>
    <tr><td rowspan="3"><strong>Muhammad Fahad</strong></td><td>Menu</td><td><code>pages/menu.html</code></td></tr>
    <tr><td>Cakes</td><td><code>pages/cakes.html</code></td></tr>
    <tr><td>Breads</td><td><code>pages/breads.html</code></td></tr>
    <tr><td rowspan="3"><strong>Arooj Fatima</strong></td><td>Traditional Sweets</td><td><code>pages/traditional-sweets.html</code></td></tr>
    <tr><td>World of Desserts</td><td><code>pages/world-of-desserts.html</code></td></tr>
    <tr><td>Gluten-Free Desserts</td><td><code>pages/gluten-free-desserts.html</code></td></tr>
    <tr><td rowspan="3"><strong>Imaan Asghar</strong></td><td>Cake Studio</td><td><code>pages/studio.html</code></td></tr>
    <tr><td>Sweet Rewards</td><td><code>pages/rewards.html</code></td></tr>
    <tr><td>Delivery &amp; Bill Estimator</td><td><code>pages/estimate.html</code></td></tr>
    <tr><td rowspan="3"><strong>Tayyab Nisar</strong></td><td>Cart</td><td><code>pages/cart.html</code></td></tr>
    <tr><td>Checkout</td><td><code>pages/checkout.html</code></td></tr>
    <tr><td>Account</td><td><code>pages/account.html</code></td></tr>
  </tbody>
</table>

Every page shares one header (with the cart count), one footer, one cart and one design, so the site works as a single shop:
- **One cart:** items added on Home, Menu, Cakes, Breads, the dessert pages or the Cart page all go into the same cart (`localStorage` key `crumbery_cart`).
- **Same prices everywhere:** Cart and Checkout work out the total with the estimator's rules: member tier discount, promo code, delivery fee by distance and 5% tax.
- **Rewards apply everywhere:** the member's tier on Sweet Rewards sets the discount on the Estimator, Cart and Checkout.

## How to Run
Some pages use JavaScript modules, which browsers block when a file is opened straight from disk (`file://`), so the site must be served by a local server.

1. Open the project folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey) from the Extensions panel.
3. Right-click `index.html` and choose **Open with Live Server**, or click **Go Live** in the status bar.
4. The site opens at `http://127.0.0.1:5500/index.html`. Use the header to move between pages.

An internet connection is needed for Google Fonts and Bootstrap, which load from a CDN.

## Folder Structure
```
index.html        home page (the only page at the root)
pages/            every other page: menu, cakes, breads, traditional-sweets, world-of-desserts,
                  gluten-free-desserts, studio, rewards, estimate, about, cart, checkout, account
css/              styles: tokens.css (colours, fonts), theme.css (shared design), footer.css,
                  each page's own stylesheet (css/pages/ for studio, rewards, estimate)
js/               scripts: shared-cart.js (one cart), site-nav.js (header, cart count, account link),
                  site-footer.js, pricing.js (totals), data_bakery.js + data.js (product catalogs),
                  data/ and cake/ for the estimator and Cake Studio
images/           every photo used on the site
docs/             Prototype_and_Feedback_Report.pdf, prototype-photos/, feedback-photos/,
                  ai-logs/<roll no>/
README.md
```

## Feature Table

<table>
  <thead>
    <tr><th>Member</th><th>Feature</th><th>Category</th><th>Page</th></tr>
  </thead>
  <tbody>
    <tr><td rowspan="2"><strong>Mian Muhammad Hashir</strong></td><td>Contact form with validation and success message</td><td>Forms &amp; Input</td><td>Contact</td></tr>
    <tr><td>Mobile hamburger navigation</td><td>Interaction</td><td>Home</td></tr>
    <tr><td rowspan="2"><strong>Muhammad Fahad</strong></td><td>Product cards rendered from JavaScript data</td><td>Data &amp; Display</td><td>Menu</td></tr>
    <tr><td>Search, category filters and sorting</td><td>Interaction</td><td>Menu</td></tr>
    <tr><td rowspan="2"><strong>Arooj Fatima</strong></td><td>Continent-based dessert cards</td><td>Data &amp; Display</td><td>World Desserts</td></tr>
    <tr><td>Continent filter buttons</td><td>Interaction</td><td>World Desserts</td></tr>
    <tr><td rowspan="18"><strong>Imaan Asghar</strong></td><td>Cake options (shape, size, layers, sponge, filling, finish, colour, toppings, dietary) rendered from a config object</td><td>Data &amp; Display</td><td>Cake Studio</td></tr>
    <tr><td>Cake message limited to 24 characters with a live counter, delivery date chips and order notes</td><td>Forms &amp; Input</td><td>Cake Studio</td></tr>
    <tr><td>Cake draft and saved designs (with canvas thumbnails) kept after reload; the finished cake is sent to the estimator</td><td>State &amp; Memory</td><td>Cake Studio</td></tr>
    <tr><td>3D cake built with CSS 3D transforms: drag to turn, open the layers, tap a layer to change its sponge, cut a slice</td><td>Interaction</td><td>Cake Studio</td></tr>
    <tr><td>Live price breakdown, notice period and Sweet Points preview at the member's tier rate</td><td>Logic &amp; Calculation</td><td>Cake Studio</td></tr>
    <tr><td>The 3D cake turns with the arrow keys, and animation is reduced for users who prefer less motion</td><td>Responsive &amp; Accessible</td><td>Cake Studio</td></tr>
    <tr><td>Points balance, lifetime points, tier badge, membership tiers and points history rendered from data</td><td>Data &amp; Display</td><td>Sweet Rewards</td></tr>
    <tr><td>Tier worked out from lifetime points (redeeming never lowers it), progress to the next tier, points expiry and the tier's discount</td><td>Logic &amp; Calculation</td><td>Sweet Rewards</td></tr>
    <tr><td>Redeem confirmation modal, history filters (All / Earned / Redeemed), monthly oven-timer game and FAQ accordion</td><td>Interaction</td><td>Sweet Rewards</td></tr>
    <tr><td>Points, tier, history and the sign-up bonus kept after reload and shared with the Estimator, Cart and Checkout</td><td>State &amp; Memory</td><td>Sweet Rewards</td></tr>
    <tr><td>Points count-up and balance changes announced to screen readers (<code>aria-live</code>), with the count-up skipped when reduced motion is on</td><td>Responsive &amp; Accessible</td><td>Sweet Rewards</td></tr>
    <tr><td>Menu rendered from the same product data as the Menu and Dessert pages, in collapsible categories, with category filter, search, sorting, product details modal and recently viewed items</td><td>Data &amp; Display</td><td>Delivery Estimator</td></tr>
    <tr><td>Delivery or pickup, GPS or sector, address and schedule inputs with a clear error message at each step; order tracker form</td><td>Forms &amp; Input</td><td>Delivery Estimator</td></tr>
    <tr><td>PKR bill with tier discount, distance-based delivery fee (Rs 150–700 within 25 km) and 5% tax, ETA range with peak hours, and points earned</td><td>Logic &amp; Calculation</td><td>Delivery Estimator</td></tr>
    <tr><td>Earliest delivery respects cake notice (3 days, 5 for gluten-free or sugar-free), the 2 PM same-day cut-off and 9 AM – 9 PM hours</td><td>Logic &amp; Calculation</td><td>Delivery Estimator</td></tr>
    <tr><td>Same-day cut-off countdown timer, clickable sector map and copy-estimate button</td><td>Interaction</td><td>Delivery Estimator</td></tr>
    <tr><td>Estimate items, delivery choice and recently viewed items restored after reload</td><td>State &amp; Memory</td><td>Delivery Estimator</td></tr>
    <tr><td>Layout stacks into one column on phones; skip-to-content link, labelled form fields, visible focus states, and totals and errors announced with <code>aria-live</code></td><td>Responsive &amp; Accessible</td><td>Delivery Estimator</td></tr>
    <tr><td rowspan="5"><strong>Tayyab Nisar</strong></td><td>Login / sign-up forms with validation</td><td>Forms &amp; Input</td><td>Login / Logout</td></tr>
    <tr><td>Cart count persists using browser storage</td><td>State &amp; Memory</td><td>Cart</td></tr>
    <tr><td>Demo login session persists using browser storage</td><td>State &amp; Memory</td><td>Login / Logout</td></tr>
    <tr><td>Quantity totals and subtotal calculation</td><td>Logic &amp; Calculation</td><td>Cart</td></tr>
    <tr><td>Promo codes (MITHAI10, WELCOME200) and checkout total</td><td>Logic &amp; Calculation</td><td>Cart</td></tr>
    <tr><td rowspan="1"><strong>All Members</strong></td><td>Responsive layout, semantic HTML, alt text and keyboard focus</td><td>Responsive &amp; Accessible</td><td>All Pages</td></tr>
  </tbody>
</table>

## Contribution Table
| Name | Roll No | Pages Built | Features Built |
|------|---------|-------------|----------------|
| Mian Muhammad Hashir | 26I-3278 | Home, About, Contact | Mobile hamburger navigation, contact form validation and success message |
| Muhammad Fahad | 26I-3224 | Menu, Cakes, Breads | Product cards from JavaScript data, search, category filters, sorting, add to cart |
| Arooj Fatima | 26I-3243 | Pakistani Sweets, World Desserts, Gluten-Free | Continent filter, gluten-free product filtering, product cards, add to cart |
| Imaan Asghar | 26I-3282 | Cake Studio, Sweet Rewards, Delivery & Bill Estimator | 3D cake customiser with live pricing and saved designs; rewards tiers, redemptions, points history and oven game; delivery and bill estimator with distance-based fees, ETA and countdown. Site-wide: the shared header, footer, cart and design, and Cart/Checkout totals using the estimator's pricing |
| Tayyab Nisar | 26I-3218 | Cart, Payment, Login / Logout | Cart quantity and totals, promo codes, demo checkout, demo login/sign-up with browser storage |

## Tech Used
- HTML5, CSS3 and vanilla JavaScript (ES modules on Cake Studio, Rewards and the Estimator)
- Bootstrap 5.3 (grid, modals, offcanvas menu, accordion) on the pages that use it
- Google Fonts: Bricolage Grotesque, Bagel Fat One, Gluten and DM Sans
- Browser `localStorage` for the cart, rewards, saved cakes, estimates and login
- CSS 3D transforms (`perspective`, `preserve-3d`, `rotateX/Y`, `translateZ`) for the Cake Studio cake

## Image Credits
All photos are stored locally in `images/`. Some product photos are AI-generated.
