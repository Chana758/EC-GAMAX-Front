import React from "react";
import { formatCurrency } from "../../../utils/formatCurrency";

const PAYMENT_LABELS = {
  khqr: "KHQR",
  aba: "ABA PayWay (Card)",
  cod: "Cash on Delivery",
};

const OrderReview = ({ items, address, paymentMethod }) => (
  <div className="space-y-6">
    <div className="p-5 rounded-2xl border border-gray-100">
      <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
        Shipping To
      </h4>
      <p className="font-bold text-sm text-gray-900">{address?.fullName}</p>
      <p className="text-xs text-gray-500">{address?.phone}</p>
      <p className="text-xs text-gray-500">
        {address?.address}
        {address?.province ? `, ${address.province}` : ""}
      </p>
      {address?.mapUrl && (
        <a href={address.mapUrl} target="_blank" rel="noreferrer" className="inline-block mt-1 text-[11px] font-bold text-green-700 hover:text-orange-600">
          Location pinned · view on map
        </a>
      )}
    </div>

    <div className="p-5 rounded-2xl border border-gray-100">
      <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
        Payment Method
      </h4>
      <p className="font-bold text-sm text-gray-900 uppercase">
        {PAYMENT_LABELS[paymentMethod] || paymentMethod}
      </p>
    </div>

    <div className="p-5 rounded-2xl border border-gray-100">
      <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3">
        Items ({items.length})
      </h4>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span className="text-gray-600 font-medium">
              {item.title} × {item.quantity}
            </span>
            <span className="font-bold text-gray-900">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default OrderReview;