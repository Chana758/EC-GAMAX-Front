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

// Shared between OrderHistory.jsx and OrderDetails.jsx so both pages
// agree on which order statuses a customer can still back out of.
export const CANCELLABLE_STATUSES = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.PENDING_CONFIRMATION,
  ORDER_STATUS.CONFIRMED,
  ORDER_STATUS.PROCESSING,
];

// Shipping
export const FREE_SHIPPING_THRESHOLD = 50;
export const SHIPPING_FEE = 5; // default rate when the province is unknown
export const SHIPPING_REGION = "Cambodia";

// Deals (shared by ProductCard, ProductInfo, Deals)
export const DEAL_IDS = [2, 5, 10, 13, 14, 17, 18, 20];
export const DISCOUNT_PERCENT = 20;

// Provinces: delivery fee + COD fee.
// ALL NUMBERS ARE SAMPLES. Replace with the shop's real rates.
const ZONES = {
  capital: { shipping: 2, codFee: 0 },
  near: { shipping: 3, codFee: 1 },
  mid: { shipping: 5, codFee: 2 },
  far: { shipping: 7, codFee: 3 },
};

const province = (name, zone, extra = {}) => ({
  name,
  ...ZONES[zone],
  zone,
  codAllowed: true,
  ...extra,
});

export const PROVINCES = [
  province("Phnom Penh", "capital"),
  province("Kandal", "near"),
  province("Kampong Speu", "near"),
  province("Takeo", "near"),
  province("Prey Veng", "near"),
  province("Svay Rieng", "near"),
  province("Kampong Cham", "mid"),
  province("Tboung Khmum", "mid"),
  province("Kampong Chhnang", "mid"),
  province("Kampong Thom", "mid"),
  province("Kampot", "mid"),
  province("Kep", "mid"),
  province("Preah Sihanouk", "mid"),
  province("Koh Kong", "far"),
  province("Siem Reap", "mid"),
  province("Battambang", "mid"),
  province("Pailin", "far"),
  province("Banteay Meanchey", "far"),
  province("Pursat", "mid"),
  province("Oddar Meanchey", "far"),
  province("Preah Vihear", "far"),
  province("Stung Treng", "far"),
  province("Kratie", "far"),
  province("Mondulkiri", "far"),
  province("Ratanakiri", "far"),
];

export const getProvince = (name) => PROVINCES.find((p) => p.name === name);

// COD fee applies only to COD orders
export const calcCodFee = (paymentMethod, provinceName) =>
  paymentMethod === "cod" ? getProvince(provinceName)?.codFee ?? 0 : 0;

// COD tiers (SAMPLE VALUES, confirm with the shop).
// Order total up to `max`: customer pays `deposit`% now by KHQR, the rest on delivery.
// deposit 0 = full COD. Above the last tier: COD not allowed (pay in full).
export const COD_TIERS = [
  { max: 500, deposit: 0 },
  { max: 2000, deposit: 30 },
  { max: 5000, deposit: 50 },
];

export const COD_FULL_MAX = COD_TIERS[0].max;
export const COD_LIMIT = COD_TIERS[COD_TIERS.length - 1].max;

// Deposit never exceeds this amount (SAMPLE)
export const COD_DEPOSIT_CAP = 1000;

// Above this total, the balance is paid by KHQR to the shop account, not cash (SAMPLE)
export const COD_CASHLESS_ABOVE = 2000;

// Incentive for paying in full online (KHQR / ABA)
export const PREPAID_BENEFITS = { freeShipping: true, noCodFee: true };

// Policies shown to the customer (SAMPLE: shop must confirm, legal review needed)
export const POLICY = {
  refundIfShopCancels: "100% refund if we cancel the order, the item is out of stock, or we do not ship within 7 days.",
  inspectBeforeAccept: "You may inspect the item on delivery and refuse it if it is damaged or not as ordered.",
  depositNonRefundable: "The deposit is not refunded if you refuse a correct order without a valid reason.",
};

// Tier for an order total (after discount), or null if COD is not allowed
export const getCodTier = (total, provinceName) => {
  if (!getProvince(provinceName)?.codAllowed) return null;
  return COD_TIERS.find((t) => total <= t.max) ?? null;
};

// "full" | "deposit" | "none"
export const getCodMode = (total, provinceName) => {
  const tier = getCodTier(total, provinceName);
  if (!tier) return "none";
  return tier.deposit === 0 ? "full" : "deposit";
};

// Deposit % for this total (0 if none)
export const getDepositPercent = (total, provinceName) =>
  getCodTier(total, provinceName)?.deposit ?? 0;

// Deposit paid now: percent of the total, capped (rounded to cents)
export const calcDeposit = (orderTotal, percent) =>
  Math.min(Math.round(orderTotal * percent) / 100, COD_DEPOSIT_CAP);

// Shipping: free over the threshold, or when paying in full online (if enabled).
// paymentMethod is optional (the cart page does not know it yet).
export const calcShipping = (subtotalAfterDiscount, provinceName, paymentMethod) => {
  if (subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD) return 0;
  if (PREPAID_BENEFITS.freeShipping && (paymentMethod === "khqr" || paymentMethod === "aba")) return 0;
  return getProvince(provinceName)?.shipping ?? SHIPPING_FEE;
};