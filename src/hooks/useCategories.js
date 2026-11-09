import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories } from "../features/products/ProductSlice";

// Replaces `import { categories } from "../../data/categories"`
// -> [{ name: "All", slug: "all" }, ...categories from the API]
const useCategories = () => {
  const dispatch = useDispatch();
  const list = useSelector((state) => state.product.categories);
  const status = useSelector((state) => state.product.categoriesStatus);

  useEffect(() => {
    if (status === "idle") dispatch(fetchCategories());
  }, [status, dispatch]);

  return useMemo(() => [{ name: "All", slug: "all" }, ...list], [list]);
};

export default useCategories;