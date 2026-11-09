import React from "react";
import { Check, Truck } from "lucide-react";

const BASE_STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"];
// COD orders start with a confirmation call
const COD_STEPS = ["pending_confirmation", ...BASE_STEPS.slice(1)];

const LABELS = {
  pending: "Pending",
  pending_confirmation: "Call to Confirm",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
};

const SHIPPING_EVENTS = [
  { key: "shipped", label: "Package left GAMMAX warehouse" },
  { key: "in_transit", label: "Arrived at Phnom Penh sorting hub" },
  { key: "out_for_delivery", label: "Out for delivery" },
  { key: "delivered", label: "Delivered" },
];

const OrderStatusTimeline = ({ status, trackingNumber }) => {
  // COD orders use their own first step; everything else is unchanged
  const steps = status === "pending_confirmation" ? COD_STEPS : BASE_STEPS;
  const currentIndex = Math.max(steps.indexOf(status), 0);
  const showTrackingDetail = ["shipped", "delivered"].includes(status);

  return (
    <div>
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const isDone = idx <= currentIndex;
          return (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center gap-2 flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isDone ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-300"
                  }`}
                >
                  {isDone ? <Check size={14} /> : <div className="w-2 h-2 rounded-full bg-current" />}
                </div>
                <span
                  className={`text-[9px] font-black uppercase tracking-widest text-center ${
                    isDone ? "text-gray-900" : "text-gray-300"
                  }`}
                >
                  {LABELS[step]}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div className={`h-0.5 flex-1 -mt-5 ${idx < currentIndex ? "bg-orange-600" : "bg-gray-100"}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Tracking only after the order has shipped */}
      {showTrackingDetail && trackingNumber && (
        <div className="mt-8 p-5 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Truck size={16} className="text-orange-600" />
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">
                Tracking Number
              </p>
            </div>
            <p className="font-black text-sm text-gray-900 tracking-wider">{trackingNumber}</p>
          </div>

          <div className="space-y-3">
            {SHIPPING_EVENTS.map((event, idx) => {
              const isDelivered = status === "delivered";
              // Simulated: "shipped" = first event done, "delivered" = all done
              const eventDone = isDelivered || idx === 0;
              return (
                <div key={event.key} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${eventDone ? "bg-orange-600" : "bg-gray-300"}`} />
                  <p className={`text-xs font-medium ${eventDone ? "text-gray-900" : "text-gray-400"}`}>
                    {event.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderStatusTimeline;