# GAMMAX: E-Commerce Frontend

Online shop for gaming gear and PC parts in Cambodia, with a customer storefront and an admin panel for the shop owner and staff.

Built with **React 19**, **Redux Toolkit**, **React Router** and **Tailwind CSS**. It talks to a Laravel REST API.

- Backend (Laravel API): [Chana758/GAMAX_API](https://github.com/Chana758/GAMAX_API)
- Live demo: coming soon

![GAMMAX storefront](docs/screenshots/home.jpg)

---

## Features

### Storefront
- Home page with categories, featured products and recently viewed items.
- Category and search pages with brand and price filters and sorting, plus a Deals page.
- Product pages with variants (for example colour or storage), each with its own price and stock.
- **Build PC:** pick one part for each slot (CPU, GPU, RAM ...) and add the whole build to the cart.
- Cart drawer, and favourites saved to the customer's account (they follow the customer to other devices).

### Account
- Register, login and logout with a Bearer token (Laravel Sanctum).
- **Forgot / reset password by email:** the link opens the reset page; the same answer is shown whether or not the email has an account.
- If the saved login stops working (expired or revoked token), the app logs out by itself.

### Checkout and orders
- Login is required for checkout (protected routes).
- 3 steps: delivery address → payment method → review.
- Address book: add, choose and delete saved addresses.
- **Totals come from the server.** The cart sends only item ids and quantities. If a price changed meanwhile, the page shows the new total and asks the customer to confirm again.
- **KHQR:** shows the shop's QR code, the exact amount in riel and a countdown to the payment deadline. The customer taps "I've paid" after paying in their bank app.
- **Cash on Delivery**, with the COD fee per province.
- Order history, order details with a status timeline, and cancelling an order.

### Admin panel (admin and staff roles)
- **Dashboard:** revenue received this month, orders, customers and out-of-stock items; a sales chart for 7 days, 30 days or 12 months (in Cambodia time); orders by status; recent orders; low stock; top categories and payment methods. All numbers come from the API.
- **Order center:** stats for the owner (money received this month vs last month, orders, average order, money to collect), a "To do" strip (orders to call, payments to check, refunds, orders to ship), status tabs, search, filters, sorting and bulk actions.
- **Order details:** next-step panel, item list, payments and refunds (USD or KHR), timeline, customer card with order history, notes and contact edits.
- **Print** invoices and packing slips for one or many orders.
- Products with variants and image upload, and categories.
- Live search and notifications in the header. Menu items are shown by permission.

---

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, Tailwind CSS 4, lucide-react icons |
| Build | Vite |
| Routing | React Router 7 (protected and admin routes) |
| State | Redux Toolkit (auth, cart, favourites, products) |
| HTTP | Axios with interceptors (Bearer token, error handling) |
| Charts | Recharts |

---

## Project structure

```
src/
├── api/            # axiosClient.js, endpoint.js and one file per resource (orderApi, productApi ...)
├── app/store.js    # Redux store
├── features/       # Redux slices: auth, cart, favorites, products
├── hooks/          # useAuth, useCart, useProducts, useShopSettings, usePermission ...
├── components/     # common UI, layout, checkout, cart, admin, dashboard ...
├── pages/          # one folder per area: home, products, checkout, orders, account, admin ...
└── routes/         # AppRoutes, ProtectedRoute, AdminRoute
utils/              # formatting, mapping API data, admin constants
```

---

## Getting started

### Requirements
- Node.js 20+
- The [GAMMAX API](https://github.com/Chana758/GAMAX_API) running locally (default `http://localhost:8000`)

### Install and run

```bash
git clone https://github.com/Chana758/EC-GAMAX-Front.git
cd EC-GAMAX-Front
npm install
cp .env.example .env
npm run dev          # http://localhost:5173
```

`.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Demo accounts come from the API's seeders (see the API README).

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

---

## Screenshots

| Order center | Order details |
|---|---|
| ![Admin order center](docs/screenshots/admin-orders.jpg) | ![Admin order details](docs/screenshots/admin-order-detail.jpg) |

---

## Roadmap

- Home page banners managed from the admin panel
- Product reviews saved on the server (they are kept in the browser for now)
- Coupons at checkout
- Deployment

---

## Author

**Sam Channa**, ITE student at the Royal University of Phnom Penh

- GitHub: [@Chana758](https://github.com/Chana758)
- Email: csam26176@gmail.com
