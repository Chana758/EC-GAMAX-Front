import React, { useState } from "react";
import { Tag, X, ChevronDown } from "lucide-react";
import useCart from "../../hooks/useCart";

// TODO Backend: replace with couponApi.validate(code)
const MOCK_COUPONS = {
  GAMMAX10: 10,
  SAVE20: 20,
};

const CouponInput = () => {
  const { couponCode, discountPercent, applyCode, removeCode } = useCart();
  const [expanded, setExpanded] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleApply = (e) => {
    e.preventDefault();
    setError("");

    const clean = code.trim().toUpperCase();
    const percent = MOCK_COUPONS[clean];
    if (!percent) {
      setError("Invalid or expired coupon code.");
      return;
    }

    applyCode(clean, percent);
    setCode("");
    setExpanded(false);
  };

  // Applied: compact success row
  if (couponCode) {
    return (
      <div className="flex items-center justify-between bg-white/5 border border-green-500/30 rounded-2xl px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="bg-green-500/20 p-1.5 rounded-lg">
            <Tag size={14} className="text-green-400" />
          </div>
          <div>
            <p className="text-sm font-black text-green-400">{couponCode}</p>
            <p className="text-[10px] text-gray-400 font-medium">{discountPercent}% discount applied</p>
          </div>
        </div>
        <button onClick={removeCode} className="text-gray-400 hover:text-white transition-colors p-1" title="Remove coupon">
          <X size={16} />
        </button>
      </div>
    );
  }

  // Collapsed: toggle link
  if (!expanded) {
    return (
      <button onClick={() => setExpanded(true)} className="flex items-center justify-between w-full text-left px-1 py-2 group">
        <span className="flex items-center gap-2 text-sm font-bold text-gray-300 group-hover:text-white transition-colors">
          <Tag size={15} /> Have a promo code?
        </span>
        <ChevronDown size={16} className="text-gray-500 group-hover:text-white transition-colors" />
      </button>
    );
  }

  // Expanded: input form
  return (
    <form onSubmit={handleApply} className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Promo Code</label>
        <button
          type="button"
          onClick={() => {
            setExpanded(false);
            setError("");
          }}
          className="text-gray-500 hover:text-white transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          autoFocus
          placeholder="e.g. GAMMAX10"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white placeholder:text-gray-500 outline-none focus:border-orange-500 transition-colors"
        />
        <button
          type="submit"
          className="shrink-0 bg-orange-600 hover:bg-orange-500 text-white px-5 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
        >
          Apply
        </button>
      </div>

      {error && <p className="text-[11px] font-bold text-red-400">{error}</p>}
    </form>
  );
};

export default CouponInput;