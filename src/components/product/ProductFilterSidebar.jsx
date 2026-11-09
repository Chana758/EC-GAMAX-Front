import React from "react";
import { SlidersHorizontal, X, Check } from "lucide-react";

const PRICE_RANGES = [
  { label: "Under $200", min: 0, max: 200 },
  { label: "$200 - $500", min: 200, max: 500 },
  { label: "$500 - $1000", min: 500, max: 1000 },
  { label: "$1000 - $2000", min: 1000, max: 2000 },
  { label: "Over $2000", min: 2000, max: Infinity },
];

const ProductFilterSidebar = ({
  brands,
  selectedBrands,
  onToggleBrand,
  priceRange,
  onSelectPriceRange,
  onReset,
}) => {
  const hasActiveFilters = selectedBrands.length > 0 || priceRange !== null;

  return (
    <div className="w-full bg-white border border-gray-100 rounded-[2rem] p-6 shadow-sm md:sticky md:top-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-900">
          <SlidersHorizontal size={14} className="text-orange-600" /> Filters
        </h3>
        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-orange-600 hover:text-orange-700 transition-colors"
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Price Range */}
      <div className="pb-6 mb-6 border-b border-gray-100">
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">
          Price
        </p>
        <div className="space-y-1">
          {PRICE_RANGES.map((range) => {
            const isChecked = priceRange?.label === range.label;
            return (
              <label
                key={range.label}
                className="flex items-center gap-3 cursor-pointer group py-2 px-2 -mx-2 rounded-xl hover:bg-orange-50/60 transition-colors"
              >
                <span
                  className={`shrink-0 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center transition-all ${
                    isChecked
                      ? "border-orange-600"
                      : "border-gray-300 group-hover:border-orange-300"
                  }`}
                >
                  {isChecked && (
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-600" />
                  )}
                </span>
                <input
                  type="radio"
                  name="priceRange"
                  checked={isChecked}
                  onChange={() => onSelectPriceRange(range)}
                  className="sr-only"
                />
                <span
                  className={`text-sm transition-colors ${
                    isChecked
                      ? "text-gray-900 font-bold"
                      : "text-gray-500 group-hover:text-gray-900"
                  }`}
                >
                  {range.label}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Brand */}
      {brands.length > 0 && (
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">
            Brand
          </p>
          <div className="space-y-1 max-h-72 overflow-y-auto pr-2 -mr-1">
            {brands.map((brand) => {
              const isChecked = selectedBrands.includes(brand);
              return (
                <label
                  key={brand}
                  className="flex items-center gap-3 cursor-pointer group py-2 px-2 -mx-2 rounded-xl hover:bg-orange-50/60 transition-colors"
                >
                  <span
                    className={`shrink-0 w-[18px] h-[18px] rounded-md border-2 flex items-center justify-center transition-all ${
                      isChecked
                        ? "bg-orange-600 border-orange-600"
                        : "border-gray-300 group-hover:border-orange-300"
                    }`}
                  >
                    {isChecked && <Check size={12} strokeWidth={3} className="text-white" />}
                  </span>
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleBrand(brand)}
                    className="sr-only"
                  />
                  <span
                    className={`text-sm transition-colors ${
                      isChecked
                        ? "text-gray-900 font-bold"
                        : "text-gray-500 group-hover:text-gray-900"
                    }`}
                  >
                    {brand}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductFilterSidebar;