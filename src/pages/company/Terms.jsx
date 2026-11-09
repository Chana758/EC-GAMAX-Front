import React from "react";
import Breadcrumb from "../../components/common/Breadcrumb";

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: "By accessing or placing an order through GAMMAX, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please do not use our website.",
  },
  {
    title: "2. Products & Pricing",
    body: "All prices are listed in USD and are subject to change without prior notice. We make every effort to display accurate pricing and product information, but errors may occasionally occur. GAMMAX reserves the right to correct any errors and to cancel orders arising from such errors.",
  },
  {
    title: "3. Orders & Payment",
    body: "An order is only confirmed once payment has been received and verified. GAMMAX accepts KHQR payment, ABA PayWay, and Cash on Delivery (COD) where available. We reserve the right to refuse or cancel any order at our discretion, including cases of suspected fraud or pricing errors.",
  },
  {
    title: "4. Shipping & Delivery",
    body: "Estimated delivery times are 1–3 business days within Phnom Penh and 3–5 business days for provinces. These are estimates only; GAMMAX is not liable for delays caused by third-party couriers, weather, or other circumstances beyond our control.",
  },
  {
    title: "5. Returns & Warranty",
    body: "Products come with the manufacturer's official warranty (1–2 years depending on the model). Defective items may be returned within 7 days of delivery for inspection. Items damaged through misuse are not covered.",
  },
  {
    title: "6. Account Responsibility",
    body: "You are responsible for maintaining the confidentiality of your account credentials and for all activity under your account. Notify us immediately if you suspect unauthorized use.",
  },
  {
    title: "7. Changes to These Terms",
    body: "GAMMAX may update these Terms of Service from time to time. Continued use of the site after changes are posted constitutes acceptance of the revised terms.",
  },
];

const Terms = () => (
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
        Last updated: January 2026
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

export default Terms;