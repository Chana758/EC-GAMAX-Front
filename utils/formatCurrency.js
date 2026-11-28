/**
 * Formats a number as a USD price string: 2599.99 -> "$2,599.99".
 * Used for every price on the site (cards, cart, orders, admin).
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
// Riel: "90,200 ៛" (no decimals)
export const formatKhr = (amount) => `${Math.round(Number(amount) || 0).toLocaleString("en-US")} ៛`;

// Amount in the currency the shop's KHQR asks for
export const formatPayment = (amount, currency) =>
  currency === "KHR" ? formatKhr(amount) : formatCurrency(amount);
