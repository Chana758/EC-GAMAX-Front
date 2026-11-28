import React from "react";
import { Truck, QrCode, ShieldCheck, PackageCheck } from "lucide-react";
import useShopSettings from "../../hooks/useShopSettings";
import { shopFacts } from "../../data/faqs";

// Why buy here: four short promises under the hero, all true for the shop
// (numbers from the shop settings). Same white card style as the product cards.
const FeatureSection = () => {
  const { settings } = useShopSettings();
  const f = shopFacts(settings);

  const items = [
    {
      icon: Truck,
      title: f.freeOver > 0 ? `Free delivery over $${f.freeOver}` : "Delivery across Cambodia",
      desc: `To all ${f.provinceCount} provinces`,
    },
    {
      icon: QrCode,
      title: f.hasKhqr && f.hasCod ? "Pay by KHQR or cash" : f.hasKhqr ? "Pay by KHQR" : "Cash on delivery",
      desc: f.hasKhqr ? (f.dynamicKhqr ? "Any Bakong app, auto-confirmed" : "ABA, ACLEDA, Wing and more") : "Pay when it arrives",
    },
    { icon: ShieldCheck, title: "Official warranty", desc: "We help you with claims" },
    { icon: PackageCheck, title: "Check before you accept", desc: "Refuse it if it's damaged" },
  ];

  return (
    <section className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 md:px-16 pt-6 md:pt-10">
      <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, desc }) => (
          <li key={title} className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 md:gap-4 md:p-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-orange-50 text-orange-600 md:h-12 md:w-12">
              <Icon size={20} strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold leading-snug text-gray-900 md:text-sm">{title}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-gray-500 md:text-xs">{desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default FeatureSection;
