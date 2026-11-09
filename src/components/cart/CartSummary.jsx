import React from "react";
import { useNavigate } from "react-router-dom";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../../utils/formatCurrency";
import { FREE_SHIPPING_THRESHOLD, calcShipping } from "../../../utils/constants";
import CouponInput from "./CouponInput";

const CartSummary = () => {
  const navigate = useNavigate();
  const { subtotal, discountAmount, discountPercent, total } = useCart();

  // Province unknown here: default rate. Checkout recalculates by province.
  const shipping = calcShipping(total);
  const grandTotal = total + shipping;

  return (
    <div className="bg-gray-900 text-white p-8 rounded-[2.5rem] lg:sticky lg:top-36 shadow-2xl shadow-gray-200 border border-white/5">
      <h3 className="text-xl font-black uppercase italic tracking-tighter mb-6 border-b border-white/10 pb-4 text-orange-500">
        Order Summary
      </h3>

      <div className="mb-6 pb-6 border-b border-white/10">
        <CouponInput />
      </div>

      <div className="space-y-4 mb-8">
        <div className="flex justify-between text-sm text-gray-400 font-medium tracking-wide">
          <span>Subtotal</span>
          <span className="text-white">{formatCurrency(subtotal)}</span>
        </div>

        {discountPercent > 0 && (
          <div className="flex justify-between text-sm text-gray-400 font-medium tracking-wide">
            <span>Discount ({discountPercent}%)</span>
            <span className="text-green-400">-{formatCurrency(discountAmount)}</span>
          </div>
        )}

        <div>
          <div className="flex justify-between items-center text-sm text-gray-400 font-medium tracking-wide">
            <span>Estimated Shipping</span>
            {shipping === 0 ? (
              <span className="text-green-400 font-bold uppercase text-[10px] tracking-widest bg-green-400/10 px-2 py-1 rounded-md">
                Free
              </span>
            ) : (
              <span className="text-white">{formatCurrency(shipping)}</span>
            )}
          </div>
          <p className="text-[10px] text-gray-500 mt-1">
            Final shipping is calculated at checkout by province.
          </p>
        </div>

        {shipping > 0 && (
          <p className="text-[11px] text-orange-400">
            Add {formatCurrency(FREE_SHIPPING_THRESHOLD - total)} more for free shipping
          </p>
        )}

        <div className="border-t border-white/10 pt-6">
          <p className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em] mb-1">
            Estimated Total
          </p>
          <p className="text-4xl font-black tracking-tighter italic text-orange-500">
            {formatCurrency(grandTotal)}
          </p>
        </div>
      </div>

      <button
        onClick={() => navigate("/checkout")}
        className="w-full bg-orange-600 text-white py-5 rounded-2xl font-black uppercase tracking-[0.15em] text-[11px] hover:bg-orange-500 transition-all shadow-lg shadow-orange-900/20 active:scale-95 mb-6"
      >
        Secure Checkout
      </button>

      <div className="flex items-center justify-center gap-2 opacity-50">
        <div className="h-px w-8 bg-gray-500"></div>
        <p className="text-[9px] text-center text-gray-400 font-bold uppercase tracking-[0.2em]">
          KHQR · ABA PAYWAY · COD
        </p>
        <div className="h-px w-8 bg-gray-500"></div>
      </div>
    </div>
  );
};

export default CartSummary;