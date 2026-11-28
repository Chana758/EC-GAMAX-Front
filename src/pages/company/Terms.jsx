import React from "react";
import Breadcrumb from "../../components/common/Breadcrumb";
import useShopSettings from "../../hooks/useShopSettings";
import { policyOf } from "../../../utils/policy";

// Written to match how the shop really works (checkout, KHQR, COD, cancellations).
// The promises (warranty, returns) come from Admin > Settings (policy).
// The shop owner should have these terms checked before launch.
const sections = (POLICY) => [
  {
    title: "1. About these terms",
    body: "These terms apply when you use the GAMMAX website or place an order with us. By placing an order you agree to them. If you do not agree, please do not order.",
  },
  {
    title: "2. Prices",
    body: "Prices are in US dollars. When you pay in riel, the riel amount uses the exchange rate shown on the payment screen. The total you see before you place the order (items, delivery, any Cash on Delivery fee and any promo code) is the total you pay. If we made an obvious pricing mistake, we contact you and you may cancel at no cost.",
  },
  {
    title: "3. Orders and payment",
    body: "KHQR: your order is confirmed when your payment reaches us; it is checked automatically through Bakong. Unpaid KHQR orders are cancelled automatically after the time shown on the payment screen. Cash on Delivery: we call the phone number in your delivery address to confirm the order, then ship it; you pay the courier when it arrives. We may refuse or cancel an order in case of suspected fraud, a pricing mistake, or when an item is out of stock; any money you paid is refunded in full.",
  },
  {
    title: "4. Cancelling an order",
    body: "You can cancel an order in My Orders as long as it is not paid and not shipped. If you already paid, contact us with your order number and we cancel it and refund you in full.",
  },
  {
    title: "5. Delivery",
    body: "We deliver to all provinces of Cambodia. Delivery times shown at checkout are estimates in business days and can be longer because of the courier, holidays or weather. You may check the item when it arrives and refuse it if it is damaged or not what you ordered.",
  },
  {
    title: "6. Warranty and returns",
    body: `${POLICY.warranty} ${POLICY.returnDays > 0 ? `Within ${POLICY.returnDays} days of delivery we accept returns of products with a factory defect; contact us with your order number and photos of the problem.` : "Products with a factory defect are handled under the manufacturer's warranty."} Damage from misuse, accidents or opening sealed parts is not covered.`,
  },
  {
    title: "7. Reviews and questions",
    body: "Only customers who received a product can review it. Reviews and questions must be about the product and must not contain insults, personal information or advertising; we may hide or delete those that do.",
  },
  {
    title: "8. Your account",
    body: "Keep your password private. You are responsible for orders placed from your account. We may block an account that is used for fraud or abuse.",
  },
  {
    title: "9. Changes",
    body: "We may update these terms. The version on this page when you place an order applies to that order.",
  },
];

const Terms = () => {
  const SECTIONS = sections(policyOf(useShopSettings().settings));

  return (
  <div className="max-w-4xl mx-auto px-6 md:px-16 py-12">
    <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Terms of Service" }]} />

    <div className="mb-10">
      <span className="text-orange-600 font-black uppercase tracking-[0.3em] text-[10px] mb-2 block">
        Legal
      </span>
      <h1 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter text-gray-900">
        Terms of <span className="text-orange-600">Service</span>
      </h1>
      <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-3">
        Last updated: November 2026
      </p>
    </div>

    <div className="space-y-8">
      {SECTIONS.map((section) => (
        <div key={section.title} className="border-b border-gray-100 pb-8 last:border-0">
          <h2 className="font-black text-lg text-gray-900 mb-3">{section.title}</h2>
          <p className="text-sm text-gray-600 leading-relaxed">{section.body}</p>
        </div>
      ))}
    </div>
  </div>
);
};

export default Terms;