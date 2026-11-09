import { useState, useMemo } from "react";

/**
 * Simple client-side pagination over an array.
 * Usage: const { page, setPage, totalPages, pageItems } = usePagination(items, 12);
 */
const usePagination = (items = [], perPage = 12) => {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));

  const pageItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return items.slice(start, start + perPage);
  }, [items, page, perPage]);

  return { page, setPage, totalPages, pageItems };
};

export default usePagination;