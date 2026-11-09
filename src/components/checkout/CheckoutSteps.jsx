import React from "react";
import { Check } from "lucide-react";

const STEPS = ["Shipping", "Payment", "Review"];

const CheckoutSteps = ({ currentStep }) => (
  <div className="flex items-center justify-center gap-2 md:gap-4 mb-12">
    {STEPS.map((label, idx) => {
      const stepNum = idx + 1;
      const isActive = stepNum === currentStep;
      const isDone = stepNum < currentStep;

      return (
        <React.Fragment key={label}>
          <div className="flex flex-col items-center gap-2">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-xs transition-all ${
                isDone
                  ? "bg-orange-600 text-white"
                  : isActive
                  ? "bg-black text-white scale-110"
                  : "bg-gray-100 text-gray-400"
              }`}
            >
              {isDone ? <Check size={16} /> : stepNum}
            </div>
            <span
              className={`text-[9px] font-black uppercase tracking-widest ${
                isActive ? "text-gray-900" : "text-gray-400"
              }`}
            >
              {label}
            </span>
          </div>
          {stepNum < STEPS.length && (
            <div className={`w-10 md:w-20 h-0.5 mb-5 ${isDone ? "bg-orange-600" : "bg-gray-100"}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

export default CheckoutSteps;