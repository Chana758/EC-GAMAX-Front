import React from "react";
import { Truck, ShieldCheck, Banknote, Trophy } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "../../../utils/constants";

const FEATURES = [
  { icon: <Truck size={16} />, title: `Free Delivery $${FREE_SHIPPING_THRESHOLD}+`, desc: "Across all of Cambodia" },
  { icon: <ShieldCheck size={16} />, title: "Official Hub", desc: "Genuine products + warranty" },
  { icon: <Banknote size={16} />, title: "Easy Payment", desc: "KHQR or cash on delivery" },
  { icon: <Trophy size={16} />, title: "Top Rewards", desc: "Earn points on every order" },
];

const FeatureCard = ({ icon, title, desc }) => (
  <div className="bg-white min-w-[140px] md:min-w-0 p-3 md:p-6 rounded-xl md:rounded-[24px] shadow-md border border-gray-50 flex flex-col items-center text-center flex-1">
    <div className="mb-2 p-2 bg-orange-50 rounded-lg text-orange-600">{icon}</div>
    <h3 className="font-black text-[8px] md:text-[11px] uppercase tracking-wider text-gray-900">{title}</h3>
    <p className="text-[8px] md:text-[11px] text-gray-400 font-medium mt-1">{desc}</p>
  </div>
);

const FeatureSection = () => (
  <section className="relative z-30 -mt-6 md:-mt-16 px-4 md:px-30">
    <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-4 md:grid md:grid-cols-4 md:overflow-visible">
      {FEATURES.map((f) => (
        <FeatureCard key={f.title} {...f} />
      ))}
    </div>
  </section>
);

export default FeatureSection;