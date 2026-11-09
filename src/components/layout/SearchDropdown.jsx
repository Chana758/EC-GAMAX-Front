import React from "react";
import { Link } from "react-router-dom";
import { Search, TrendingUp } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";

const POPULAR_FALLBACK_IDS = [1, 3, 4, 7];

const SearchDropdown = ({ searchTerm, results, allItems, onSelect }) => {
  const hasQuery = searchTerm.trim().length > 0;
  const hasResults = results.length > 0;

  const fallbackItems = allItems.filter((p) => POPULAR_FALLBACK_IDS.includes(p.id));
  const listToShow = hasResults ? results.slice(0, 5) : fallbackItems.slice(0, 4);

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150">
      {hasQuery && !hasResults && (
        <div className="px-5 pt-4 pb-2">
          <p className="text-xs font-bold text-gray-400">
            No results for <span className="text-gray-700">"{searchTerm}"</span> — try these instead:
          </p>
        </div>
      )}

      {hasQuery && hasResults && (
        <p className="px-5 pt-4 pb-1 text-[10px] font-black uppercase tracking-widest text-gray-400">
          Products
        </p>
      )}

      {!hasQuery && (
        <p className="px-5 pt-4 pb-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
          <TrendingUp size={12} className="text-orange-600" /> Popular Right Now
        </p>
      )}

      <div className="py-2">
        {listToShow.map((product) => (
          <Link
            key={product.id}
            to={`/product/${product.slug}`}
            onClick={onSelect}
            className="flex items-center gap-4 px-5 py-2.5 hover:bg-orange-50/60 transition-colors"
          >
            <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center shrink-0">
              <img src={product.image} alt={product.title} className="w-9 h-9 object-contain mix-blend-multiply" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900 truncate">{product.title}</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">{product.category}</p>
            </div>
            <p className="text-sm font-black text-orange-600 italic tracking-tighter shrink-0">
              {formatCurrency(product.price)}
            </p>
          </Link>
        ))}
      </div>

      {hasQuery && (
        <Link
          to="/category/all"
          onClick={onSelect}
          className="flex items-center justify-center gap-2 py-3 border-t border-gray-100 text-xs font-black uppercase tracking-widest text-orange-600 hover:bg-orange-50 transition-colors"
        >
          <Search size={13} /> View all results for "{searchTerm}"
        </Link>
      )}
    </div>
  );
};

export default SearchDropdown;