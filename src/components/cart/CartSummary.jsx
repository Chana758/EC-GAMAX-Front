import React from "react";
import { useNavigate } from "react-router-dom";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../../utils/formatCurrency";
import { FREE_SHIPPING_THRESHOLD } from "../../../utils/constants";
import useShopSettings from "../../hooks/useShopSettings";

// Promo codes come back with the coupons API (CouponInput.jsx is kept for that).
const CartSummary = () => {
  const navigate = useNavigate();
  const { subtotal } = useCart();
  const { settings } = useShopSettings();

  // The province is chosen at checkout, where the server sets the exact fee
  const freeOver = settings?.free_shipping_over ?? FREE_SHIPPING_THRESHOLD;
  const isFree = freeOver > 0 && subtotal >= freeOver;
  const lowestFee = settings?.provinces.length ? Math.min(...settings.provinces.map((p) => p.shipping_fee)) : null;

  return (
    <div className="bg-gray-900 text-white p-8 rounded-[2.5rem] lg:sticky lg:top-36 shadow-2xl shadow-gray-200 border border-white/5">
      <h3 className="text-xl font-black uppercase italic tracking-tighter mb-6 border-b border-white/10 pb-4 text-orange-500">
        Order Summary
      </h3>

      <div className="space-y-4 mb-8">
        <div className="flex justify-between text-sm text-gray-400 font-medium tracking-wide">
          <span>Subtotal</span>
          <span className="text-white">{formatCurrency(subtotal)}</span>
        </div>

        <div>
          <div className="flex justify-between items-center text-sm text-gray-400 font-medium tracking-wide">
            <span>Shipping</span>
            {isFree ? (
              <span className="text-green-400 font-bold uppercase text-[10px] tracking-widest bg-green-400/10 px-2 py-1 rounded-md">
                Free
              </span>
            ) : (
              <span className="text-white">{lowestFee != null ? `From ${formatCurrency(lowestFee)}` : "At checkout"}</span>
            )}
          </div>
          {!isFree && (
            <p className="text-[10px] text-gray-500 mt-1">The exact fee depends on your province.</p>
          )}
        </div>

        {!isFree && freeOver > 0 && (
          <p className="text-[11px] text-orange-400">
            Add {formatCurrency(freeOver - subtotal)} more for free shipping
          </p>
        )}

        <div className="border-t border-white/10 pt-6">
          <p className="text-[10px] uppercase font-bold text-gray-500 tracking-[0.2em] mb-1">
            {isFree ? "Estimated Total" : "Total before delivery"}
          </p>
          <p className="text-4xl font-black tracking-tighter italic text-orange-500">
            {formatCurrency(subtotal)}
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
          KHQR · Cash on Delivery
        </p>
        <div className="h-px w-8 bg-gray-500"></div>
      </div>
    </div>
  );
};

export default CartSummary;