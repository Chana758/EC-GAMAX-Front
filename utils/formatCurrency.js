/**
 * Formats a number as a USD price string, matching the "$XXX.XX"
 * pattern already used throughout ProductCard, CartItem, etc.
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return `$${num.toFixed(2)}`;
}; 