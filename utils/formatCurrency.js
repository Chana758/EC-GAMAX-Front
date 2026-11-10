/**
 * Formats a number as a USD price string, matching the "$XXX.XX"
 * pattern already used throughout ProductCard, CartItem, etc.
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `$${num.toFixed(2)}`;
}; 
// Riel: "90,200 ៛" (no decimals)
export const formatKhr = (amount) => `${Math.round(Number(amount) || 0).toLocaleString("en-US")} ៛`;

// Amount in the currency the shop's KHQR asks for
export const formatPayment = (amount, currency) =>
  currency === "KHR" ? formatKhr(amount) : formatCurrency(amount);
