import React from "react";
import Breadcrumb from "../../components/common/Breadcrumb";
import useShopSettings from "../../hooks/useShopSettings";

// Written to match what the system really stores and who receives it.
// The shop owner should have this policy checked before launch.
const SECTIONS = [
  {
    title: "1. What we collect",
    body: "Account: your name, email, phone number and password (stored encrypted, we cannot read it). Orders: the delivery name, phone, address, province, an optional map pin, the items, the amounts and the payment status. If you contact us: your message, name, email and the internet address it came from. If you connect Telegram: your Telegram chat ID and username. Reviews and questions you write, with your first name and last initial shown publicly.",
  },
  {
    title: "2. Why we use it",
    body: "To deliver your orders, call you to confirm Cash on Delivery orders, check KHQR payments, answer your messages and questions, and send you updates about your orders by email, in the bell on this site and in Telegram if you connected it. We do not send advertising emails unless you ask for them.",
  },
  {
    title: "3. Payments",
    body: "KHQR payments go from your bank app to the shop's account through Bakong (National Bank of Cambodia). We never see your bank login or card details; we only check whether the payment for your order arrived. Cash on Delivery is paid to the courier.",
  },
  {
    title: "4. Who receives your data",
    body: "Our delivery partner receives the name, phone and address of each order to deliver it. Bakong is asked whether a KHQR payment arrived. Our email provider and Telegram carry the order messages. We do not sell your data.",
  },
  {
    title: "5. Stored in your browser",
    body: "Your browser keeps your login, cart, recently viewed products, language and similar settings so the site works. We do not use advertising trackers.",
  },
  {
    title: "6. How long we keep it",
    body: "Order records are kept for accounting and warranty. You can ask us to delete your account; we then remove your profile, saved addresses and Telegram link, and keep only what the law requires for past orders.",
  },
  {
    title: "7. Your rights",
    body: "You can see and change your name, email, phone and addresses in Settings. To get a copy of your data or delete your account, write to us at {email}.",
  },
  {
    title: "8. Changes",
    body: "We may update this policy. The date at the top shows the latest version.",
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
        Last updated: November 2026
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