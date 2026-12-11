import React from "react";
import { ShieldCheck, Truck, QrCode, Banknote, RotateCcw } from "lucide-react";
import useShopSettings from "../../hooks/useShopSettings";

// Scrolling bar under the header. Delivery, payment and returns come from Admin > Settings.
const buildItems = (settings) => {
  const items = [{ icon: ShieldCheck, text: "Genuine products", strong: "official warranty" }];
  if (!settings) return items; // still loading

  // The "free delivery over $X" line is already in the header (Navbar), so it is not repeated here
  const { free_shipping_for_prepaid: freePrepaid } = settings;
  const methods = settings.payment_methods ?? [];
  const returnDays = settings.policy?.return_days;

  if (freePrepaid && methods.includes("khqr")) {
    items.push({ icon: Truck, text: "Free delivery", strong: "when you pay by KHQR" });
  }
  if (methods.includes("khqr")) {
    items.push({ icon: QrCode, text: "Pay with", strong: "KHQR" });
  }
  if (methods.includes("cod")) {
    items.push({ icon: Banknote, text: "Pay with", strong: "cash on delivery" });
  }
  if (returnDays > 0) {
    items.push({ icon: RotateCcw, text: "Faulty product returns", strong: `within ${returnDays} days` });
  }
  return items;
};

const AnnouncementBar = () => {
  const { settings } = useShopSettings();
  const items = buildItems(settings);

  return (
    <div className="announce w-full overflow-hidden border-b border-orange-600/30 bg-black text-white">
      <div className="announce-track flex w-max py-2.5">
        {/* Two identical halves make the loop seamless */}
        {[0, 1].map((half) => (
          <ul key={half} aria-hidden={half === 1} className="flex shrink-0">
            {[...items, ...items].map(({ icon: Icon, text, strong }, i) => (
              <li
                key={i}
                className="flex items-center gap-2 whitespace-nowrap px-7 text-[11px] font-bold uppercase italic tracking-widest md:text-xs"
              >
                <Icon size={15} className="shrink-0 text-orange-500" />
                <span>
                  {text} <span className="text-orange-400">{strong}</span>
                </span>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <style>{`
        @keyframes announce-scroll { to { transform: translateX(-50%); } }
        .announce-track { animation: announce-scroll 45s linear infinite; }
        .announce:hover .announce-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .announce-track { animation: none; } }
      `}</style>
    </div>
  );
};

export default AnnouncementBar;