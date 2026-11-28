import React from "react";
import { useSelector } from "react-redux";
import useRecentlyViewed from "../../hooks/useRecentlyViewed";
import ProductCard from "../product/ProductCard";

const RecentlyViewed = () => {
  const { getViewedIds } = useRecentlyViewed();
  const allItems = useSelector((state) => state.product.items);

  const viewedIds = getViewedIds();
  // Preserve the most-recent-first order from storage rather than the
  // order products happen to sit in the catalog array.
  const viewedProducts = viewedIds
    .map((id) => allItems.find((p) => p.id === id))
    .filter(Boolean);

  // Nothing to show for first-time visitors — render nothing rather than
  // an empty section with just a heading.
  if (viewedProducts.length === 0) return null;

  return (
    <section className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-6 md:py-10">
      {/* Same heading as the other rows on the home page */}
      <div className="mb-6 md:mb-8">
        <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-2 block">
          Pick Up Where You Left Off
        </span>
        <h2 className="text-lg md:text-4xl font-black italic uppercase tracking-tighter text-gray-900">
          Recently <span className="text-orange-600">Viewed</span>
        </h2>
      </div>

      {/* Same grid and card size as the other rows: 4 cards (5 on big screens) */}
      <div className="grid grid-cols-2 md:grid-cols-4 3xl:grid-cols-5 [&>*:nth-child(5)]:hidden 3xl:[&>*:nth-child(5)]:flex gap-3 sm:gap-4 md:gap-6 items-stretch">
        {viewedProducts.slice(0, 5).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
};

export default RecentlyViewed;