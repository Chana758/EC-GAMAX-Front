import React from "react";
import { useSelector } from "react-redux";
import ProductCard from "./ProductCard";
import { inStockFirst } from "../../../utils/mapProduct";

const RelatedProducts = ({ category, currentProductId }) => {
  const allItems = useSelector((state) => state.product.items);

  const related = inStockFirst(
    allItems.filter((p) => p.category === category && p.id !== currentProductId)
  ).slice(0, 5); // the 5th shows on big screens only

  if (related.length === 0) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-16 py-16 border-t border-gray-100">
      <h2 className="text-lg md:text-2xl font-black italic uppercase tracking-tighter text-gray-900 mb-8">
        You May Also <span className="text-orange-600">Like</span>
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 3xl:grid-cols-5 [&>*:nth-child(5)]:hidden 3xl:[&>*:nth-child(5)]:flex gap-3 sm:gap-4 md:gap-6">
        {related.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default RelatedProducts;