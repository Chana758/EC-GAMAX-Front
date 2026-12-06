# GAMMAX — E-commerce Frontend

Storefront and admin panel for **GAMMAX**, an online shop for gaming PCs, parts and accessories in Cambodia.
Customers shop in **Khmer or English** and pay with **KHQR** (confirmed automatically) or cash on delivery; the owner and staff run the shop from the same app.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Redux](https://img.shields.io/badge/Redux%20Toolkit-2-764ABC?logo=redux&logoColor=white)

- **Backend (Laravel API):** [Chana758/GAMAX_API](https://github.com/Chana758/GAMAX_API)
- **Live demo:** coming soon

![GAMMAX storefront](docs/screenshots/home.jpg)

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Khmer and English](#khmer-and-english)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Author](#author)

---

## Features

### Storefront
- Home page with banners managed from the admin, categories, best sellers from real sales and recently viewed products.
- Category, search and **Deals** pages with brand and price filters and sorting (price, newest, best selling, top rated).
- Product pages with options (colour, RAM, storage…), each with its own price and stock, a photo gallery, **reviews** from real buyers, **questions and answers**, and **"Notify me"** when an option is sold out.
- **Build PC:** pick one part for each slot (CPU, GPU, RAM…) and add the whole build to the cart.
- Favourites saved to the account, so they follow the customer to other devices.
- About, FAQs, Contact, Terms and Privacy pages filled from the shop's real settings; floating chat button (Telegram or phone).
- Works from phones up to 27-inch screens.

### Account
- Register, log in and log out (Bearer token), email confirmation, forgot and reset password.
- Profile and password settings, saved delivery addresses, link the shop's Telegram bot.
- Notification bell for order updates.

### Checkout and orders
- 3 steps: delivery address → payment method → review. Login is required.
- **Totals come from the server.** The cart sends only item ids and quantities; if a price changed meanwhile, the new total is shown and the customer confirms again.
- Coupons, delivery fee per province, free delivery threshold, and an optional delivery pin on Google Maps.
- **KHQR:** a QR for the exact amount in dollars or riel, a countdown, "Save QR image" for paying on the same phone, and a page that **updates by itself** when Bakong confirms the payment, then shows a **payment successful** page.
- **Cash on delivery** with the COD fee per province.
- Order history, order details with a status timeline, cancelling, and a printable invoice.

### Admin panel (admin and staff)
- **Dashboard:** revenue, orders, customers, stock, sales chart, orders by status, recent orders, low stock.
- **Orders:** status tabs, search, filters, "to do" strip, owner stats, CSV export, bulk actions, printable invoices and packing slips.
- **Order details:** next step, items, payments and refunds (USD or KHR), timeline, customer card, notes.
- **Catalog:** products with options and image upload, categories, brands with logos, banners with schedules, coupons.
- **Customers:** reviews, questions, contact messages, users (block, change role), and the **waiting list** of "Notify me" requests.
- **Sales report** with period comparison and **activity log** (who changed what), for admins.
- **Settings:** delivery zones and fees, payment methods, order limits, shop info, low-stock level and promises.
- The menu follows each person's permissions, and the admin code is loaded only when someone opens `/admin`.

---

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, Tailwind CSS 4, lucide-react icons |
| Build | Vite 7 |
| Routing | React Router 7 (protected and admin routes, lazy-loaded admin pages) |
| State | Redux Toolkit (auth, cart, favourites, products) |
| HTTP | Axios with interceptors (Bearer token, sign out on 401) |
| Charts | Recharts |
| Maps and QR | @vis.gl/react-google-maps, qrcode.react |
| Language | Small built-in Khmer/English layer (`src/i18n`) |

---

## Project structure

```
src/
├── api/            # axiosClient, endpoint list and one file per resource (orderApi, productApi …)
├── app/store.js    # Redux store
├── features/       # Redux slices: auth, cart, favorites, products, ui
├── hooks/          # useShopSettings, usePermission, useReviews, useAdminList …
├── i18n/           # Khmer dictionary and the language switch
├── components/     # common UI, layout, home, product, cart, checkout, account, admin, dashboard …
├── pages/          # home, products, search, deals, build-pc, checkout, orders, account, company, admin …
└── routes/         # AppRoutes, ProtectedRoute, AdminRoute, lazy page loader
utils/              # formatting, mapping API data, admin constants
docs/screenshots/   # images used in this README
```

---

## Getting started

### Requirements
- Node.js 20+
- The [GAMMAX API](https://github.com/Chana758/GAMAX_API) running (by default on `http://localhost:8000`)

### Install and run

```bash
git clone https://github.com/Chana758/EC-GAMAX-Front.git
cd EC-GAMAX-Front
npm install
cp .env.example .env
npm run dev          # http://localhost:5173
```

### Environment

| Variable | What it is for |
|---|---|
| `VITE_API_BASE_URL` | The API, for example `http://localhost:8000/api/v1` |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional. Google Maps key for the delivery pin; leave empty to offer "Use my current location" only. Restrict it to your site in Google Cloud. |

Demo accounts come from the API's seeders (see the API README).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

---

## Khmer and English

The language switch sits in the top bar. The storefront is translated at run time from the dictionary in `src/i18n/km.js` (with the Kantumruy Pro font for Khmer), so adding a translation means adding one line there. The admin panel stays in English.

---

## Screenshots

| Order center | Order details |
|---|---|
| ![Admin order center](docs/screenshots/admin-orders.jpg) | ![Admin order details](docs/screenshots/admin-order-detail.jpg) |

---

## Deployment

`npm run build` creates static files in `dist/`. Serve them with Nginx on the same domain as the API, with every unknown path falling back to `index.html` so React Router can handle it.
The full server setup (API, frontend, HTTPS, queue and scheduler) is in the API's [docs/DEPLOY.md](https://github.com/Chana758/GAMAX_API/blob/main/docs/DEPLOY.md).

---

## Author

**Sam Channa** — ITE student at the Royal University of Phnom Penh

- GitHub: [@Chana758](https://github.com/Chana758)
- Email: csam26176@gmail.com
