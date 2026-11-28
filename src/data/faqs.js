import { Truck, ShieldCheck, Wrench, CreditCard } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "../../utils/constants";
import { policyOf } from "../../utils/policy";

// FAQs page + the 3 cards on the home page.
// Answers that depend on shop rules (delivery days and fees, free delivery, payment)
// are built from GET /api/v1/settings, so they stay true when the shop changes a rule.
// While the settings load (or if they fail) the answers use safe defaults.
// icon = component (not element), so this file needs no JSX.

const money = (n) => `$${Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

// "1-3" -> [1, 3]
const dayRange = (days) => String(days ?? "").split("-").map(Number).filter((n) => !Number.isNaN(n));

const joinDays = (list, fallback) => {
  const nums = list.flatMap(dayRange);
  if (nums.length === 0) return fallback;
  const lo = Math.min(...nums);
  const hi = Math.max(...nums);
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
};

const listWords = (words) =>
  words.length <= 1 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

// The shop facts the answers (and the About page) use
export const shopFacts = (settings) => {
  const provinces = settings?.provinces ?? [];
  const capital = provinces.filter((p) => p.zone === "capital");
  const others = provinces.filter((p) => p.zone !== "capital");
  const fees = provinces.map((p) => p.shipping_fee);
  const codFees = provinces.filter((p) => p.cod_allowed).map((p) => p.cod_fee);
  const methods = settings?.payment_methods ?? ["khqr", "cod"];
  const khqr = settings?.khqr ?? {};

  return {
    provinceCount: provinces.length || 25,
    capitalDays: joinDays(capital.map((p) => p.delivery_days), "1–3"),
    provinceDays: joinDays(others.map((p) => p.delivery_days), "3–5"),
    freeOver: settings ? Number(settings.free_shipping_over) : FREE_SHIPPING_THRESHOLD,
    minFee: fees.length ? Math.min(...fees) : null,
    maxFee: fees.length ? Math.max(...fees) : null,
    maxCodFee: codFees.length ? Math.max(...codFees) : 0,
    codExcluded: provinces.filter((p) => !p.cod_allowed).map((p) => p.name),
    hasKhqr: methods.includes("khqr"),
    hasCod: methods.includes("cod"),
    dynamicKhqr: Boolean(khqr.dynamic),
    payWithinHours: khqr.pay_within_hours ?? 24,
    payInRiel: (khqr.currencies ?? [khqr.currency]).includes("KHR"),
    khrPerUsd: khqr.khr_per_usd ?? null,
  };
};

export const buildFaqCategories = (settings) => {
  const f = shopFacts(settings);
  const POLICY = policyOf(settings);
  const free = f.freeOver > 0;

  const feeText =
    f.minFee === null
      ? "The delivery fee depends on your province"
      : f.minFee === f.maxFee
        ? `Delivery costs ${money(f.minFee)}`
        : `Delivery costs ${money(f.minFee)}–${money(f.maxFee)} depending on your province`;

  const ways = [
    f.hasKhqr && "KHQR (scan with ABA, ACLEDA, Wing or any Bakong banking app)",
    f.hasCod && "Cash on Delivery",
  ].filter(Boolean);

  const codNotes = [
    f.hasCod && f.maxCodFee > 0 && `Cash on Delivery has a small extra fee in some provinces (up to ${money(f.maxCodFee)}).`,
    f.hasCod && f.codExcluded.length > 0 && `Cash on Delivery isn't available in ${listWords(f.codExcluded)}.`,
  ].filter(Boolean);

  const khqrSteps = f.dynamicKhqr
    ? `Choose KHQR at checkout and place your order. A KHQR code for your order appears on the screen: scan it with ABA, ACLEDA, Wing or any Bakong banking app. The amount is already filled in, so you only confirm the payment in your app. Your order is confirmed automatically a few seconds after you pay. Please pay within ${f.payWithinHours} hours: unpaid orders are cancelled automatically and nothing is charged.`
    : `Choose KHQR at checkout and place your order. You will see our QR, the exact amount and your order number. Scan the QR in your banking app, enter the amount, write the order number in the remark, then tap "I've paid". We confirm your order as soon as we see the payment. Please pay within ${f.payWithinHours} hours: unpaid orders are cancelled automatically and nothing is charged.`;

  return [
    {
      category: "Orders & Delivery",
      icon: Truck,
      items: [
        {
          question: "How long does delivery take?",
          answer: `Phnom Penh: ${f.capitalDays} business days. Other provinces: ${f.provinceDays} business days. We deliver to all ${f.provinceCount} provinces of Cambodia.`,
          preview: true,
          previewAnswer: `${f.capitalDays} business days in Phnom Penh, ${f.provinceDays} in the provinces.`,
        },
        {
          question: "How much is delivery?",
          answer: `${feeText}${free ? `, and it's free when your items total ${money(f.freeOver)} or more` : ""}. You see the exact fee at checkout before you place the order.`,
        },
        {
          question: "Do you deliver outside Cambodia?",
          answer: "Not at the moment. We deliver within Cambodia only.",
        },
        {
          question: "How do I track my order?",
          answer: "Open My Orders to see the status of every order. We also tell you at each step (confirmed, shipped, delivered) by email and in the bell at the top of this site, and in Telegram if you connect it in Settings → Notifications. When the courier gives us a tracking number, it is in the shipping message.",
        },
        {
          question: "Can I change my delivery address after ordering?",
          answer: "If your order hasn't shipped yet, contact us as soon as possible with your order number and we'll update it for you.",
        },
      ],
    },
    {
      category: "Payments",
      icon: CreditCard,
      items: [
        {
          question: "What payment methods are available?",
          answer: [`${listWords(ways)}.`, ...codNotes, "Every fee is shown before you place the order."].join(" "),
          preview: true,
          previewAnswer: `${listWords(ways.map((w) => w.replace(/ \(.*\)$/, "")))}. Every fee is shown before you order.`,
        },
        f.hasKhqr && {
          question: "How do I pay with KHQR?",
          answer: khqrSteps,
        },
        f.hasKhqr && f.payInRiel && {
          question: "Can I pay in riel?",
          answer: `Yes. On the payment screen you can pay in US dollars or in riel.${f.khrPerUsd ? ` The riel amount uses our rate of ${Number(f.khrPerUsd).toLocaleString("en-US")} ៛ per $1,` : " The riel amount is"} shown before you pay.`,
        },
        f.hasCod && {
          question: "How does Cash on Delivery work?",
          answer: "Choose Cash on Delivery at checkout. Our team calls the phone number in your delivery address to confirm the order, then we ship it. You pay the courier when it arrives.",
        },
        f.hasCod && {
          question: "Why was my Cash on Delivery order not confirmed?",
          answer: "Cash on Delivery orders ship only after our team confirms them by phone. If we can't reach you, the order stays on hold and may be cancelled. Contact us if you missed our call.",
        },
        {
          question: "Do you have promo codes?",
          answer: "When we run a promotion, enter the code in the Promo code box at checkout. The discount is shown before you place the order. One code per order.",
        },
        {
          question: "Can I cancel my order?",
          answer: "Yes. Open My Orders and cancel it, as long as you haven't paid yet and it hasn't shipped. If you already paid, contact us with your order number: we cancel it and refund you in full.",
        },
      ].filter(Boolean),
    },
    {
      category: "Warranty & Returns",
      icon: ShieldCheck,
      items: [
        {
          question: "Is there a product warranty?",
          answer: POLICY.warranty,
          preview: true,
          previewAnswer: POLICY.warrantyShort,
        },
        {
          question: "Can I check the item before I accept it?",
          answer: `${POLICY.inspectBeforeAccept} This applies to every order.`,
        },
        {
          question: "Can I return a product?",
          answer: `${POLICY.returnDays > 0 ? `Within ${POLICY.returnDays} days of delivery we accept returns of products with a factory defect. Contact us with your order number and photos of the problem. Damage from misuse or accidents isn't covered.` : "Products with a factory defect are repaired or replaced under the manufacturer's warranty. Contact us with your order number and photos of the problem."}`,
        },
        {
          question: "What if the shop cancels my order?",
          answer: POLICY.refundIfShopCancels,
        },
      ],
    },
    {
      category: "Technical Support",
      icon: Wrench,
      items: [
        {
          question: "Do you help set up a new PC?",
          answer: POLICY.pcSetup,
        },
        {
          question: "Which parts are compatible with my PC?",
          answer: "Use Build PC to plan a PC part by part, or send us your parts list through the Contact page. We check compatibility before you buy.",
        },
        {
          question: "Can I upgrade my gear later?",
          answer: "Most of our laptops and desktop builds can be upgraded. Contact us with your model and we'll confirm which parts fit before you buy.",
        },
      ],
    },
  ];
};

// The 3 cards on the home page (icon stays a component)
export const buildPreviewFaqs = (settings) =>
  buildFaqCategories(settings).flatMap((cat) =>
    cat.items
      .filter((item) => item.preview)
      .map((item) => ({
        question: item.question,
        answer: item.previewAnswer ?? item.answer,
        icon: cat.icon,
      }))
  );
