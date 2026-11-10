/**
 * Centralized route paths so pages/components don't hardcode strings.
 * Matches the routes defined in AppRoutes.jsx.
 */
export const ROUTES = {
  HOME: "/",
  CATEGORY: (slug) => `/category/${slug}`,
  PRODUCT: (id) => `/product/${id}`,
  SEARCH: (q) => `/search?q=${encodeURIComponent(q)}`,
  CART: "/cart",
  CHECKOUT: "/checkout",
  ORDER_SUCCESS: "/order-success",
  LOGIN: "/login",
  REGISTER: "/register",
  FAVORITES: "/favorites",
  SETTINGS: "/settings",
  ABOUT: "/about",
  FAQS: "/faqs",
  CONTACT: "/contact",
};

export const ORDER_STATUS = {
  PENDING: "pending",
  PENDING_CONFIRMATION: "pending_confirmation", // COD: waiting for the confirmation call
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

// Whether a customer may cancel is decided by the server (order.can_cancel).

// Shown in marketing text (home, product page, FAQ). The real rule is on the server:
// config/shop.php "free_shipping_over" (keep both the same). Fees per province: GET /api/v1/settings
export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_REGION = "Cambodia";

// Deals (shared by ProductCard, ProductInfo, Deals)
export const DEAL_IDS = [2, 5, 10, 13, 14, 17, 18, 20];
export const DISCOUNT_PERCENT = 20;

// Policies shown to the customer (SAMPLE: shop must confirm, legal review needed)
export const POLICY = {
  refundIfShopCancels: "100% refund if we cancel the order, the item is out of stock, or we do not ship within 7 days.",
  inspectBeforeAccept: "You may inspect the item on delivery and refuse it if it is damaged or not as ordered.",
};
