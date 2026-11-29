<<<<<<< HEAD
 # SE-E_Group08_Crumbery
# — Traditional Sweets, World of Desserts & Gluten-Free Desserts

A responsive, 3-page dessert showcase website for **Crumbery** built with semantic HTML, modular CSS, and vanilla JavaScript.

- **About Page & Documentation:** Mian M. Hashir (26i-3278)

## Project Structure

```text
butter-and-crumb-p3/
├── index.html                  # Traditional Sweets Collection (10 South Asian sweets)
├── world-of-desserts.html      # World of Desserts (16 global desserts across 6 continents)
├── gluten-free-desserts.html   # Gluten-Free Desserts (6 treats + "Why Choose" section)
├── css/
│   └── styles.css              # Shared theme variables (#4A2C1D, #C8553D, #F2C14E, #FDF1DF) & responsive layout
├── js/
│   ├── data.js                 # Unified catalog (32 total desserts across all 3 pages)
│   ├── storage.js              # Reusable localStorage helpers for cart & custom PKR prices
│   └── app.js                  # Shared card renderer, search, filters, editable PKR prices & cart drawer
└── assets/
    └── images/                 # Food photography for all 32 desserts
```

## Features

- **Warm Crumbery Theme**: Crust Brown (`#4A2C1D`), Terracotta (`#C8553D`), Mustard (`#F2C14E`), and Cream (`#FDF1DF`).
- **Traditional Sweets Collection (`index.html`)**: 10 traditional sweets with vegetarian/gluten-free badges and editable PKR pricing.
- **World of Desserts (`world-of-desserts.html`)**: 16 iconic desserts across **Asia**, **Africa**, **Europe**, **North America**, **South America**, and **Oceania** with continent category filtering.
- **Gluten-Free Desserts (`gluten-free-desserts.html`)**: 6 gluten-free desserts with Gluten-Free badges, editable PKR prices, and the *"Why Choose Our Gluten-Free Treats?"* section.
- **Synchronized Cart & Pricing**: Adding items or editing PKR prices on any page synchronizes automatically via `localStorage`.



## Theme
Theme #20: Home Bakery

## Links
- Live Website: https://username.github.io/...
- Google Form: https://docs.google.com/forms/u/1/d/1P_nWLJcJDTnAXpcfFkt6xGDR0J9LxQRWqlN8Ep1uBmQ/edit?usp=sharing_eip_se_dm&ts=6b086418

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
| Responsive layout, semantic HTML, alt text and keyboard focus | Responsive & Accessible | All Pages | All Members |

## Contribution Table
| Name | Roll No | Pages Built | Features Built |
|------|---------|-------------|----------------|
| Mian Muhammad Hashir | 26I-3278 | Home, About, Contact | 24-hour sourdough schedule, ingredient provenance table, interactive WAI-ARIA FAQ accordion (`js/about.js`), mobile navigation |
| Muhammad Fahad | 26I-3224 | Menu, Cakes, Breads | Product cards from JavaScript data, search, category filters, sorting, add to cart |
| Arooj Fatima | 26I-3243 | Pakistani Sweets, World Desserts, Gluten-Free | Continent filter, gluten-free product filtering, product cards, add to cart |
| Imaan Asghar | 26I-3282 | Allergy Info, Custom Orders, Events | Allergen filters, custom order form with validation and review summary |
| Tayyab Nisar | 26I-3218 | Cart, Payment, Login / Logout | Cart quantity and totals, promo codes, demo checkout, demo login/sign-up with browser storage |
 
## About & Craft Page (`pages/about.html`)
- **Contributor:** Mian Muhammad Hashir (`26I-3278`)
- **Features & Architecture:**
  - **24-Hour Sourdough & Lamination Schedule:** Responsive 4-column timeline highlighting daily levain refresh, cultured butter lamination, and hearth bakes.
  - **Regional Millers & Ingredient Provenance:** Structured specification table tracking extraction rates, butterfat percentages, and local suppliers.
  - **Interactive Baker's FAQ Accordion:** Powered by `js/about.js` with full WAI-ARIA (`aria-expanded`, `aria-controls`) accessibility.
=======
# SE-E_Group08_Crumbery
## My Contributions:
I'm responsible for developing the **Add to Cart, Checkout, and Account** pages. These sections allow users to manage selected products, place orders, and access their account details, providing a simple and user-friendly shopping experience.
>>>>>>> origin/main
