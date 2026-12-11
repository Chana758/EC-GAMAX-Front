import React from "react";
import { Loader2 } from "lucide-react";
import BakongKhqr from "./BakongKhqr";
import useShopSettings from "../../hooks/useShopSettings";

/**
 * Pay a KHQR order with Bakong: the QR has the amount inside and the page
 * confirms the payment by itself. onUpdated(order) gets the order once it changes.
 */
const KhqrPayment = ({ order, onUpdated }) => {
  const { settings } = useShopSettings();

  if (!settings) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 size={24} className="animate-spin text-gray-300" />
      </div>
    );
  }

  if (!settings.khqr?.dynamic) {
    return (
      <p className="py-10 text-center text-sm font-bold text-gray-500">
        KHQR payment is not available right now. Please contact us or choose Cash on Delivery.
      </p>
    );
  }

  return <BakongKhqr order={order} onUpdated={onUpdated} khqr={settings.khqr} onUnavailable={() => {}} />;
};

export default KhqrPayment;