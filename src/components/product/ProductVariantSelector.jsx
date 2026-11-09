import React from "react";
import { formatCurrency } from "../../../utils/formatCurrency";

// Real variants from the API: each has its own options (config), price and stock.
const labelOf = (v) => {
  const values = Object.values(v.config || {}).filter(Boolean);
  return values.length ? values.join(" · ") : v.title;
};

const ProductVariantSelector = ({ variants = [], selectedId, onSelect }) => {
  if (variants.length < 2) return null;

  return (
    <div className="mb-8">
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
        Choose option
      </p>
      <div className="flex flex-wrap gap-2">
        {variants.map((v) => {
          const selected = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onSelect(v.id)}
              aria-pressed={selected}
              className={`rounded-xl border-2 px-4 py-2.5 text-left transition-all ${
                selected
                  ? "border-orange-600 bg-orange-50"
                  : "border-gray-200 hover:border-gray-300"
              } ${!v.inStock ? "opacity-50" : ""}`}
            >
              <span className={`block text-xs font-black uppercase tracking-wider ${selected ? "text-orange-600" : "text-gray-700"}`}>
                {labelOf(v)}
              </span>
              <span className="block text-[11px] font-semibold text-gray-500">
                {v.inStock ? formatCurrency(v.price) : "Out of stock"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProductVariantSelector;