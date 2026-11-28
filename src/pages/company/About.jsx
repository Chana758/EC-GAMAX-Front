import React from "react";
import { Link } from "react-router-dom";
import { Tag, QrCode, PackageCheck, ShieldCheck, Search, CreditCard, Truck, Bell, ArrowRight } from "lucide-react";
import pic from "../../assets/Images/pc1.jpg";
import useShopSettings from "../../hooks/useShopSettings";
import { shopFacts } from "../../data/faqs";
import { policyOf } from "../../../utils/policy";

// Everything on this page is true for the shop today: numbers come from the
// shop settings (GET /api/v1/settings), promises from Admin > Settings (policy).
const About = () => {
  const { settings } = useShopSettings();
  const f = shopFacts(settings);
  const POLICY = policyOf(settings);

  const payWays = [f.hasKhqr && "KHQR", f.hasCod && "Cash"].filter(Boolean).join(" · ");

  const facts = [
    { value: f.provinceCount, label: "Provinces we deliver to" },
    { value: `${f.capitalDays} days`, label: "Delivery in Phnom Penh" },
    f.freeOver > 0
      ? { value: `$${f.freeOver}+`, label: "Free delivery" }
      : { value: `${f.provinceDays} days`, label: "Delivery in provinces" },
    { value: payWays, label: "Ways to pay" },
  ];

  const reasons = [
    {
      icon: Tag,
      title: "Clear prices",
      desc: "You see the full total, delivery included, before you place the order. Nothing is added later.",
    },
    {
      icon: QrCode,
      title: "Pay your way",
      desc: [
        f.hasKhqr &&
          (f.dynamicKhqr
            ? "Scan our KHQR with any Bakong banking app and your order confirms by itself."
            : "Pay by KHQR with any Bakong banking app."),
        f.hasCod && "Or pay cash when your order arrives.",
      ]
        .filter(Boolean)
        .join(" "),
    },
    { icon: PackageCheck, title: "Check before you accept", desc: POLICY.inspectBeforeAccept },
    { icon: ShieldCheck, title: "Real warranty", desc: POLICY.warrantyShort },
  ];

  const steps = [
    { icon: Search, title: "Pick your gear", desc: "Browse by category, or plan a full PC part by part with Build PC." },
    {
      icon: CreditCard,
      title: "Pay",
      desc: [f.hasKhqr && "KHQR right away", f.hasCod && "cash on delivery after a quick confirmation call"]
        .filter(Boolean)
        .join(", or ")
        .replace(/^./, (c) => c.toUpperCase()) + ".",
    },
    { icon: Truck, title: "We deliver", desc: `Phnom Penh in ${f.capitalDays} business days, other provinces in ${f.provinceDays}.` },
    { icon: Bell, title: "Follow every step", desc: "Updates by email, in the bell on this site, and in Telegram if you connect it." },
  ];

  return (
    <div className="bg-[#fbfbfb] py-16 md:py-24">
      <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-6 md:px-16">
        {/* Who we are */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-orange-600 font-black uppercase tracking-[0.4em] text-[10px] mb-4 block">
            About Us
          </span>
          <h1 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter text-gray-900 mb-6">
            About <span className="text-orange-600">GAMMAX</span>
          </h1>
          <p className="text-gray-500 leading-relaxed text-lg">
            GAMMAX is an online store in Cambodia for gaming PCs, PC parts, laptops, monitors and accessories.
            We keep buying hardware simple: clear prices, honest advice, delivery to every province,
            and payment the way you already pay.
          </p>
        </div>

        {/* Shop facts (from the shop settings) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20 max-w-4xl mx-auto">
          {facts.map((fact) => (
            <div key={fact.label} className="text-center p-6 bg-white rounded-2xl border border-gray-100">
              <p className="text-2xl md:text-3xl font-black text-orange-600 italic tracking-tighter mb-1">{fact.value}</p>
              <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{fact.label}</p>
            </div>
          ))}
        </div>

        {/* Why shop with us */}
        <h2 className="text-center text-2xl md:text-3xl font-black italic uppercase tracking-tighter text-gray-900 mb-10">
          Why shop <span className="text-orange-600">with us</span>
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-24">
          {reasons.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 hover:border-orange-500/30 hover:shadow-xl hover:-translate-y-1 transition-all duration-500"
            >
              <div className="mb-5 bg-orange-50 w-fit p-3.5 rounded-2xl text-orange-600">
                <Icon size={28} />
              </div>
              <h3 className="text-base font-black uppercase italic tracking-tighter text-gray-900 mb-3">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* How ordering works */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-12 mb-16">
          <h2 className="text-center text-2xl md:text-3xl font-black italic uppercase tracking-tighter text-gray-900 mb-10">
            How ordering <span className="text-orange-600">works</span>
          </h2>
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, desc }, i) => (
              <li key={title} className="text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-3 mb-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-600 text-sm font-black text-white">
                    {i + 1}
                  </span>
                  <Icon size={20} className="text-orange-600" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* The person behind the shop */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-12 mb-16">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-600 mb-8 text-center">
            The Team Behind GAMMAX
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-8 max-w-2xl mx-auto">
            <img src={pic} alt="Sam Channa" className="w-28 h-28 rounded-2xl object-cover shrink-0 border-4 border-orange-50" />
            <div className="text-center sm:text-left">
              <h3 className="text-xl font-black uppercase italic tracking-tighter text-gray-900">Sam Channa</h3>
              <p className="text-orange-600 font-bold text-xs uppercase tracking-widest mb-3">Founder</p>
              <p className="text-sm text-gray-500 leading-relaxed">
                "Our goal is to create a digital experience that matches the raw power of the hardware we provide — built
                for speed, reliability, and the Cambodian gaming community."
              </p>
            </div>
          </div>
        </div>

        {/* Next step */}
        <div className="bg-gray-950 rounded-[2.5rem] p-10 md:p-16 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-600/10 blur-[100px] rounded-full" />
          <div className="relative z-10">
            <h2 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter text-white mb-4">
              Ready to gear up?
            </h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              Browse the full collection, or ask us anything before you buy.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/category/all"
                className="bg-orange-600 hover:bg-orange-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs inline-flex items-center gap-2 transition-all active:scale-95"
              >
                Shop Now <ArrowRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="border border-white/20 hover:border-orange-500 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs inline-flex items-center gap-2 transition-all active:scale-95"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
