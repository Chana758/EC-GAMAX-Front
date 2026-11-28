import React from "react";
import { Truck, ShieldCheck, Banknote, Trophy } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "../../../utils/constants";

const FEATURES = [
  { icon: Truck, title: `Free Delivery $${FREE_SHIPPING_THRESHOLD}+`, desc: "Across all of Cambodia" },
  { icon: ShieldCheck, title: "Official Hub", desc: "Genuine products + warranty" },
  { icon: Banknote, title: "Easy Payment", desc: "KHQR or cash on delivery" },
  { icon: Trophy, title: "Top Rewards", desc: "Earn points on every order" },
];

// Thin lines between the four items: a 2 x 2 grid on phones, one row on larger screens
const DIVIDERS = [
  "",
  "border-l",
  "border-t md:border-t-0 md:border-l",
  "border-l border-t md:border-t-0",
];

// One white bar (not four separate cards) that sits a little over the bottom of the hero,
// lined up with the page content below it.
const FeatureSection = () => (
  <section className="relative z-30 -mt-6 md:-mt-12 max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16">
    <div className="grid grid-cols-2 md:grid-cols-4 overflow-hidden rounded-2xl md:rounded-3xl bg-white shadow-xl shadow-gray-900/[0.06] ring-1 ring-gray-100">
      {FEATURES.map(({ icon: Icon, title, desc }, i) => (
        <div
          key={title}
          className={`flex flex-col items-start gap-2.5 border-gray-100 p-4 md:flex-row md:items-center md:gap-4 md:px-6 md:py-5 ${DIVIDERS[i]}`}
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600 md:h-11 md:w-11">
            <Icon size={18} strokeWidth={2.25} />
          </span>
          <div className="min-w-0">
            <h3 className="text-[11px] font-black uppercase tracking-wider text-gray-900 md:text-xs">{title}</h3>
            <p className="mt-0.5 text-[11px] font-medium leading-snug text-gray-400 md:text-xs">{desc}</p>
          </div>
        </div>
      ))}
    </div>
  </section>
);

export default FeatureSection;
