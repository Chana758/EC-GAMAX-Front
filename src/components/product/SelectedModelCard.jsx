import React from "react";
import { formatCurrency } from "../../../utils/formatCurrency";

const SelectedModelCard = ({ product }) => (
  <div className="flex items-center gap-4 p-4 bg-gray-50 border border-gray-100 rounded-2xl mb-10">
    <div className="w-16 h-16 bg-white border border-gray-100 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
      <img src={product.image} alt={product.title} className="w-12 h-12 object-contain" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-0.5">
        Selected Model
      </p>
      <p className="text-sm font-black text-gray-900 truncate">{product.title}</p>
    </div>
    <p className="text-lg font-black text-orange-600 italic tracking-tighter shrink-0">
      {formatCurrency(product.price)}
    </p>
  </div>
);

export default SelectedModelCard;