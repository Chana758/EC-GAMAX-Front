import { Truck, ShieldCheck, Wrench, CreditCard } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, POLICY } from "../../utils/constants";

// Single source of truth for FAQs (FAQs page + home preview).
// icon = component (not element), so this file needs no JSX.
// preview: true -> also shown in the 3 cards on the home page.
export const FAQ_CATEGORIES = [
  {
    category: "Orders & Shipping",
    icon: Truck,
    items: [
      {
        question: "How long does delivery take?",
        answer: `Delivery takes 1–3 business days within Phnom Penh and 3–5 business days for provinces. Orders over $${FREE_SHIPPING_THRESHOLD} ship free within Cambodia. You'll receive a tracking number once your order ships.`,
        preview: true,
        previewAnswer: "Delivery takes 1–3 days in Phnom Penh and 3–5 days in provinces.",
      },
      {
        question: "Do you deliver outside Cambodia?",
        answer: "International shipping is available for select destinations. Free delivery applies to Cambodia only; for other countries, contact us for a quote before ordering.",
      },
      {
        question: "Can I change my delivery address after ordering?",
        answer: "If your order hasn't shipped yet, contact our support team as soon as possible and we'll update it for you.",
      },
    ],
  },
  {
    category: "Payments",
    icon: CreditCard,
    items: [
      {
        question: "What payment methods are available?",
        answer: "KHQR (scan with ABA, ACLEDA, Wing or any Bakong app) and Cash on Delivery. A small COD fee may apply depending on your province, and every fee is shown before you place the order.",
        preview: true,
        previewAnswer: "KHQR (any Bakong banking app) or Cash on Delivery.",
      },
      {
        question: "How do I pay with KHQR?",
        answer: "Choose KHQR at checkout and place your order. You will see our QR, the exact amount and your order number. Scan the QR in your banking app, enter the amount, write the order number in the remark, then tap \"I've paid\". We confirm your order as soon as we see the payment. Unpaid orders are cancelled automatically after the time shown, and nothing is charged.",
      },
      {
        question: "How does Cash on Delivery work?",
        answer: "Choose Cash on Delivery at checkout. Our team calls the phone number in your delivery address to confirm the order, then we ship it. You pay the courier when it arrives.",
      },
      {
        question: "Why was my Cash on Delivery order not confirmed?",
        answer: "COD orders are only shipped after our team confirms them by phone. If we can't reach you, the order stays on hold and may be cancelled. Contact support if you missed our call.",
      },
      {
        question: "Can I cancel my order?",
        answer: "Yes. Open My Orders and cancel it any time before it ships. If you already paid by KHQR, contact us and we will cancel it and refund you.",
      },
      {
        question: "Can I inspect the item before accepting it?",
        answer: `${POLICY.inspectBeforeAccept} This applies to every order.`,
      },
    ],
  },
  {
    category: "Warranty & Returns",
    icon: ShieldCheck,
    items: [
      {
        question: "Is there a product warranty?",
        answer: "All GAMMAX products come with a 1–2 year official manufacturer warranty depending on the model, and we handle local warranty claims for you.",
        preview: true,
        previewAnswer: "All GAMMAX products come with a 1–2 year official warranty depending on the model.",
      },
      {
        question: "Can I return a product?",
        answer: "Returns are accepted within 7 days of delivery if the product has a factory defect. Items damaged through misuse aren't covered.",
      },
    ],
  },
  {
    category: "Technical Support",
    icon: Wrench,
    items: [
      {
        question: "Is software support available?",
        answer: "Yes — we provide free Windows and driver installation for all new PC builds purchased from GAMMAX.",
      },
      {
        question: "Can I upgrade my gear later?",
        answer: "Most of our laptops and desktop builds are upgradable. Contact us with your model and we'll confirm compatibility before you buy any upgrade parts.",
      },
    ],
  },
];

// Flat list for the home-page cards (icon stays a component)
export const PREVIEW_FAQS = FAQ_CATEGORIES.flatMap((cat) =>
  cat.items
    .filter((item) => item.preview)
    .map((item) => ({
      question: item.question,
      answer: item.previewAnswer ?? item.answer,
      icon: cat.icon,
    }))
);