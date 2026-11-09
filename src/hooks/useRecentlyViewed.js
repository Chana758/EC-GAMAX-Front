import { useCallback } from "react";
import { storage } from "../../utils/storage";

const STORAGE_KEY = "recentlyViewed";
const MAX_ITEMS = 8;

/**
 * Tracks product IDs the person has looked at, most-recent first,
 * persisted to localStorage so it survives refresh/navigation.
 */
const useRecentlyViewed = () => {
  const getViewedIds = useCallback(() => storage.get(STORAGE_KEY, []), []);

  // Call this from a product detail page — moves the id to the front,
  // dedupes, and caps the list at MAX_ITEMS.
  const recordView = useCallback(
    (productId) => {
      const current = getViewedIds();
      const updated = [productId, ...current.filter((id) => id !== productId)].slice(
        0,
        MAX_ITEMS
      );
      storage.set(STORAGE_KEY, updated);
    },
    [getViewedIds]
  );

  return { getViewedIds, recordView };
};

export default useRecentlyViewed;