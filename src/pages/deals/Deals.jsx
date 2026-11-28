import React from "react";
import { Flame } from "lucide-react";
import useProducts from "../../hooks/useProducts";
import Breadcrumb from "../../components/common/Breadcrumb";
import ProductCard from "../../components/product/ProductCard";
import EmptyState from "../../components/common/EmptyState";

// A deal = a product whose displayed variant has compare_price > price (set in admin)
const Deals = () => {
  const { deals, isLoading } = useProducts();

  if (isLoading) {
    return <p className="py-32 text-center text-sm font-bold text-gray-400">Loading deals...</p>;
  }

  if (deals.length === 0) {
    return (
      <EmptyState
        icon={Flame}
        title="No deals right now"
        description="Check back soon — new deals drop every week."
        actionLabel="Browse Products"
        actionTo="/category/all"
      />
    );
  }

  const topDiscount = Math.max(...deals.map((p) => p.discountPercent || 0));

  return (
    <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-6 md:py-12">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Deals" }]} />

      <div className="bg-gray-900 rounded-[2.5rem] p-8 md:p-12 mb-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-orange-600/20 blur-[120px] rounded-full" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-orange-600/20 border border-orange-600/30 px-4 py-1.5 rounded-full mb-4">
            <Flame size={14} className="text-orange-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500">
              Limited Time
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl font-[1000] italic uppercase tracking-tighter text-white mb-3">
            Hot <span className="text-orange-500">Deals</span>
          </h1>
          <p className="text-gray-400 font-medium text-sm max-w-md">
            Save up to {topDiscount}% on selected gaming gear. While stocks last.
          </p>
        </div>
      </div>

      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-6">
        {deals.length} Products on sale
      </p>

      <div className="grid grid-cols-2 xl:grid-cols-4 3xl:grid-cols-5 gap-3 sm:gap-4 md:gap-6 items-stretch">
        {deals.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default Deals;