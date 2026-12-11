import React from "react";

// Floating text in the top right of the banner (laptops and up).
// Every value comes from the coupon made in Admin > Coupons.
const PromoCoupon = ({ coupon }) => {
  if (!coupon) return null;

  // "10% off (up to $5.00)" -> "10% off" + "up to $5.00"
  const [headline, extra] = coupon.label.split(" (");
  const upTo = extra?.replace(")", "");

  const until = coupon.ends_at
    ? new Date(coupon.ends_at).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        timeZone: "Asia/Phnom_Penh",
      })
    : null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-20 z-20 hidden lg:block">
      <div className="mx-auto flex max-w-7xl justify-end px-16">
        <div className="promo-float flex flex-col items-center text-center text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.7)]">
          <p className="text-xs font-bold uppercase tracking-[0.5em] text-orange-200">
            Limited-time offer
          </p>

          <p className="mt-1 bg-gradient-to-b from-white from-40% to-orange-300 bg-clip-text px-3 text-6xl xl:text-7xl font-black italic uppercase tracking-tight text-transparent">
            {headline}
          </p>

          <p className="mt-2 text-base font-semibold">
            Use code{" "}
            <span className="border-b-2 border-dashed border-orange-400 font-mono text-xl font-black tracking-widest text-orange-400">
              {coupon.code}
            </span>{" "}
            at checkout
          </p>

          <p className="mt-2 text-xs text-slate-200">
            {[
              upTo,
              coupon.min_subtotal ? `orders over $${coupon.min_subtotal}` : null,
              until ? `until ${until}` : null,
            ].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      <style>{`
        @keyframes promo-float { 50% { transform: translateY(-8px); } }
        @media (prefers-reduced-motion: no-preference) { .promo-float { animation: promo-float 4s ease-in-out infinite; } }
      `}</style>
    </div>
  );
};

export default PromoCoupon;