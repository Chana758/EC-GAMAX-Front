import { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../features/products/ProductSlice";
import { searchProducts } from "../../utils/searchProducts";

// One place to read products. The first component that uses it triggers the load.
const useProducts = () => {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.product.items);
  const status = useSelector((state) => state.product.status);
  const error = useSelector((state) => state.product.error);

  useEffect(() => {
    if (status === "idle") dispatch(fetchProducts());
  }, [status, dispatch]);

  const getById = useCallback((id) => items.find((p) => p.id === Number(id)), [items]);
  const getBySlug = useCallback((slug) => items.find((p) => p.slug === slug), [items]);
  const getByIds = useCallback(
    (ids) => ids.map((id) => items.find((p) => p.id === id)).filter(Boolean),
    [items]
  );
  const getByCategory = useCallback((category) => items.filter((p) => p.category === category), [items]);
  const search = useCallback((query) => searchProducts(items, query), [items]);

  // A deal = in stock and the displayed variant has compare_price > price
  const deals = useMemo(() => items.filter((p) => p.inStock && p.onSale), [items]);

  return {
    items,
    status,
    error,
    isLoading: status === "idle" || status === "loading",
    getById,
    getBySlug,
    getByIds,
    getByCategory,
    search,
    deals,
  };
};

export default useProducts;