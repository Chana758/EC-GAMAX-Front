import React from "react";
import { useSelector } from "react-redux";
import { History } from "lucide-react";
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
      <div className="flex items-center gap-2 mb-6 md:mb-8">
        <History size={16} className="text-orange-600" />
        <h2 className="text-lg md:text-3xl font-black italic uppercase tracking-tighter text-gray-900">
          Recently <span className="text-orange-600">Viewed</span>
        </h2>
      </div>

      <div className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {viewedProducts.map((product) => (
          <div key={product.id} className="w-[200px] md:w-[260px] shrink-0">
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </section>
  );
};

export default RecentlyViewed;