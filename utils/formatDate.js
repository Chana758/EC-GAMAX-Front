/**
 * Formats a date as "12 Oct 2024", matching the style used in
 * Settings.jsx order history.
 */
export const formatDate = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};