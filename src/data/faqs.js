import { Truck, ShieldCheck, Wrench, CreditCard } from "lucide-react";
import {
  FREE_SHIPPING_THRESHOLD,
  COD_TIERS,
  COD_FULL_MAX,
  COD_LIMIT,
  POLICY,
} from "../../utils/constants";

// "30% for orders up to $2000, 50% for orders up to $5000"
const depositText = COD_TIERS.filter((t) => t.deposit > 0)
  .map((t) => `${t.deposit}% for orders up to $${t.max}`)
  .join(", ");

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
        answer: `We accept KHQR (scan with any Bakong / banking app), ABA PayWay (Visa, Mastercard, UnionPay, ABA account) and Cash on Delivery. COD is available for orders up to $${COD_FULL_MAX}; larger orders up to $${COD_LIMIT} need a deposit.`,
        preview: true,
        previewAnswer: "We accept KHQR, ABA PayWay (cards) and Cash on Delivery.",
      },
      {
        question: "Is my payment information safe?",
        answer: "Yes. GAMMAX never sees or stores your card details — card and ABA payments are processed directly through ABA PayWay's secure, bank-hosted checkout, and KHQR payments go through your own banking app.",
      },
      {
        question: "How does Cash on Delivery work?",
        answer: `Choose Cash on Delivery at checkout. Orders up to $${COD_FULL_MAX} are paid fully on delivery. Larger orders need a deposit paid by KHQR first (${depositText}), and the rest is paid on delivery. Orders above $${COD_LIMIT} must be paid in full before shipping. A COD fee may apply by province and is shown before you place the order. Our team will call the phone number you provided to confirm the order before we ship it.`,
      },
      {
        question: "Why was my Cash on Delivery order not confirmed?",
        answer: "COD orders are only shipped after our team confirms them by phone. If we can't reach you, the order stays on hold and may be cancelled. Contact support if you missed our call.",
      },
      {
      question: "What happens to my payment if the order is cancelled?",
      answer: `${POLICY.refundIfShopCancels} ${POLICY.depositNonRefundable}`,
      },
      {
        question: "Can I inspect the item before accepting it?",
        answer: `${POLICY.inspectBeforeAccept} This applies to every payment method.`,
      },
      {
        question: "Is there a benefit to paying in full online?",
        answer: "Yes. Orders paid in full by KHQR or ABA PayWay get free delivery and no COD fee.",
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