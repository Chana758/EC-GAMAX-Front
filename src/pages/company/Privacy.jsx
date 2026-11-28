import React from "react";
import Breadcrumb from "../../components/common/Breadcrumb";
import useShopSettings from "../../hooks/useShopSettings";

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "We collect information you provide directly — name, email, phone number, and delivery address — when you create an account, place an order, or contact support. We also store basic usage data such as items you've viewed or added to your cart, to improve your shopping experience.",
  },
  {
    title: "2. How We Use Your Information",
    body: "Your information is used to process orders, deliver products, provide customer support, and send order-related updates. If you opt in, we may also send promotional emails about deals and new arrivals — you can unsubscribe at any time.",
  },
  {
    title: "3. Payment Information",
    body: "GAMMAX does not store your full payment credentials. Payments made via KHQR or ABA PayWay are processed through their respective secure systems; GAMMAX only retains a record of the transaction status for your order.",
  },
  {
    title: "4. Cookies",
    body: "We use cookies and local storage to keep you logged in, remember your cart and wishlist, and understand how visitors use our site. You can control cookie preferences through your browser settings or the cookie banner shown on your first visit.",
  },
  {
    title: "5. Sharing of Information",
    body: "We do not sell your personal information. Data may be shared with delivery partners solely to fulfill your order, or with payment providers solely to process your transaction.",
  },
  {
    title: "6. Your Rights",
    body: "You may request access to, correction of, or deletion of your personal data by contacting us at {email}. Deleting your account will remove your saved addresses, order preferences, and profile information from our systems.",
  },
  {
    title: "7. Changes to This Policy",
    body: "We may update this Privacy Policy periodically to reflect changes in our practices. We encourage you to review this page occasionally for the latest information.",
  },
];

const Privacy = () => {
  const email = useShopSettings().settings?.contact?.email ?? "our support email";

  return (
  <div className="max-w-4xl mx-auto px-6 md:px-16 py-12">
    <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Privacy Policy" }]} />

    <div className="mb-10">
      <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-2 block">
        Legal
      </span>
      <h1 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter text-gray-900">
        Privacy <span className="text-orange-600">Policy</span>
      </h1>
      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-3">
        Last updated: January 2026
      </p>
    </div>

    <div className="space-y-8">
      {SECTIONS.map((section) => (
        <div key={section.title} className="border-b border-gray-100 pb-8 last:border-0">
          <h2 className="font-black text-lg text-gray-900 mb-3">{section.title}</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{section.body.replace("{email}", email)}</p>
        </div>
      ))}
    </div>
  </div>
  );
};

export default Privacy;