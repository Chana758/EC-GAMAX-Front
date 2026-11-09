import { useState, useCallback } from "react";
import { storage } from "../../utils/storage";

// TODO Backend: replace with reviewApi (GET/POST /variants/{id}/reviews, approved only).
// Until then reviews are kept in this browser's localStorage, per product.
// No seed data: a product with no reviews shows an empty state.
const load = (productId) => storage.get(`reviews:${productId}`, []);

// Best-effort check: the product appears in a saved order (cart items carry productId)
const hasBeenOrdered = (productId) => {
  const orders = storage.get("orders", []);
  return orders.some((order) =>
    order.items?.some((item) => (item.productId ?? item.id) === productId)
  );
};

const useReviews = (productId) => {
  const [state, setState] = useState(() => ({ id: productId, list: load(productId) }));

  // Product changed (same component, new route param): reload during render
  let reviews = state.list;
  if (state.id !== productId) {
    reviews = load(productId);
    setState({ id: productId, list: reviews });
  }

  const addReview = useCallback(
    ({ name, rating, comment }) => {
      const newReview = {
        id: Date.now(),
        name,
        rating,
        comment,
        date: new Date().toISOString(),
        verified: hasBeenOrdered(productId),
      };
      const updated = [newReview, ...reviews];
      setState({ id: productId, list: updated });
      storage.set(`reviews:${productId}`, updated);
    },
    [productId, reviews]
  );

  const reviewCount = reviews.length;
  const averageRating = reviewCount
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
    : 0;

  return { reviews, addReview, reviewCount, averageRating };
};

export default useReviews;