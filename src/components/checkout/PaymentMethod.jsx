import React from "react";
import { Wallet, ShieldCheck, Banknote, QrCode, BadgeCheck } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";
import {
  getProvince,
  getCodMode,
  getDepositPercent,
  calcDeposit,
  COD_FULL_MAX,
  COD_LIMIT,
  COD_CASHLESS_ABOVE,
  PREPAID_BENEFITS,
  POLICY,
} from "../../../utils/constants";

const PaymentMethod = ({ selected, onSelect, province, total }) => {
  const prov = getProvince(province);
  const codMode = getCodMode(total, province); // full | deposit | none
  const percent = getDepositPercent(total, province);
  const codAvailable = codMode !== "none";
  const fee = prov?.codFee ? formatCurrency(prov.codFee) : "Free";
  const balanceByKhqr = total > COD_CASHLESS_ABOVE;

  const codDesc = !prov
    ? "Choose a province in your address to check availability."
    : !prov.codAllowed
    ? `Cash on Delivery is not available in ${prov.name}.`
    : codMode === "full"
    ? `Pay when you receive. COD fee: ${fee}. We'll call to confirm.`
    : codMode === "deposit"
    ? `Pay a ${percent}% deposit (about ${formatCurrency(calcDeposit(total, percent))}) by KHQR now, the rest on delivery${
        balanceByKhqr ? " by KHQR to our shop account" : ""
      }. COD fee: ${fee}.`
    : `Orders above ${formatCurrency(COD_LIMIT)} must be paid in full by KHQR or ABA.`;

  const prepaidPerk =
    PREPAID_BENEFITS.freeShipping || PREPAID_BENEFITS.noCodFee
      ? "Pay in full: free delivery, no COD fee"
      : null;

  const methods = [
    { id: "khqr", label: "KHQR", desc: "Scan with any Bakong / banking app", icon: QrCode, disabled: false, badge: prepaidPerk },
    { id: "aba", label: "ABA PayWay (Card)", desc: "Visa, Mastercard, UnionPay or ABA account", icon: Wallet, disabled: false, badge: prepaidPerk },
    {
      id: "cod",
      label: codMode === "deposit" ? "Cash on Delivery (deposit)" : "Cash on Delivery",
      desc: codDesc,
      icon: Banknote,
      disabled: !codAvailable,
      badge: null,
    },
  ];

  // Protection shown for the selected method
  const protection =
    selected === "cod"
      ? [POLICY.inspectBeforeAccept, POLICY.refundIfShopCancels, codMode === "deposit" ? POLICY.depositNonRefundable : null]
      : [POLICY.refundIfShopCancels, POLICY.inspectBeforeAccept];

  return (
    <div className="space-y-3">
      {methods.map(({ id, label, desc, icon: Icon, disabled, badge }) => (
        <button
          key={id}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(id)}
          className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
            disabled
              ? "opacity-50 cursor-not-allowed border-gray-100"
              : selected === id
              ? "border-orange-600 bg-orange-50/50 shadow-sm"
              : "border-gray-100 hover:border-gray-200"
          }`}
        >
          <div
            className={`p-3 rounded-xl shrink-0 ${
              selected === id && !disabled ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-400"
            }`}
          >
            <Icon size={22} />
          </div>
          <div className="min-w-0">
            <p className="font-black text-sm text-gray-900">{label}</p>
            <p className="text-xs text-gray-500 font-medium">{desc}</p>
            {badge && (
              <span className="inline-block mt-1.5 text-[10px] font-black uppercase tracking-widest text-green-700 bg-green-50 px-2 py-0.5 rounded-md">
                {badge}
              </span>
            )}
          </div>
        </button>
      ))}

      {/* Protection for both buyer and seller */}
      <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl space-y-2">
        <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
          <ShieldCheck size={14} /> Your protection
        </p>
        {protection.filter(Boolean).map((line) => (
          <p key={line} className="flex items-start gap-2 text-xs text-gray-600 leading-relaxed">
            <BadgeCheck size={14} className="text-green-600 mt-0.5 shrink-0" /> {line}
          </p>
        ))}
        {selected === "cod" && codAvailable && (
          <p className="text-xs text-gray-500 leading-relaxed pt-1">
            Our team will call you to confirm the order before shipping.
            {codMode === "deposit" ? ` Orders over ${formatCurrency(COD_FULL_MAX)} need a deposit.` : ""}
          </p>
        )}
      </div>
    </div>
  );
};

export default PaymentMethod;