import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useProducts from "../../hooks/useProducts";
import ProductCard from "../product/ProductCard";
import { inStockFirst } from "../../../utils/mapProduct";

// mode: "new" (latest first) | "deals" (has a discount) | "best" (admin-picked until orders exist)
const FeaturedProducts = ({ title, highlight, subtitle, mode = "new", viewAllLink = "/category/all" }) => {
  const { items, deals } = useProducts();

  // Best sellers: most units sold in confirmed orders. Before the first sales,
  // the products ticked "Featured" in Admin > Products.
  const pickBest = () => {
    const inStock = items.filter((p) => p.inStock);
    const sold = inStock.filter((p) => p.soldCount > 0).sort((a, b) => b.soldCount - a.soldCount);
    if (sold.length >= 4) return sold;
    const featured = inStock.filter((p) => p.isFeatured && !sold.includes(p));
    return [...sold, ...featured];
  };

  const pool =
    mode === "deals" ? deals
    : mode === "best" ? pickBest()
    : inStockFirst(items); // newest first (API order), sold out last

  // 4 cards; big screens (3xl) show a 5th so the row stays full
  const featured = pool.slice(0, 5);

  if (featured.length === 0) return null;

  return (
    <section className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 py-6 md:py-10">
      <div className="flex items-end justify-between mb-6 md:mb-8">
        <div>
          <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-2 block">
            {subtitle}
          </span>
          <h2 className="text-lg md:text-4xl font-black italic uppercase tracking-tighter text-gray-900">
            {title} <span className="text-orange-600">{highlight}</span>
          </h2>
        </div>

        <Link
          to={viewAllLink}
          className="hidden md:flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-orange-600 transition-colors"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 3xl:grid-cols-5 [&>*:nth-child(5)]:hidden 3xl:[&>*:nth-child(5)]:flex gap-3 sm:gap-4 md:gap-6 items-stretch">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <div className="mt-6 text-center md:hidden">
        <Link
          to={viewAllLink}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-600"
        >
          View All <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
};

export default FeaturedProducts;