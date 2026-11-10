import React from "react";
import { ShieldCheck, Banknote, QrCode, Wallet, BadgeCheck } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";
import { POLICY } from "../../../utils/constants";
import { codUnavailableReason } from "../../../utils/mapOrder";

// Only the methods the server allows (GET /settings -> payment_methods) are shown.
// KHQR / ABA have their screens ready (KhqrPayment, AbaPayment) and appear here once enabled.
const METHOD_INFO = {
  cod: { label: "Cash on Delivery", icon: Banknote },
  khqr: { label: "KHQR", icon: QrCode, desc: "Scan with any Bakong / banking app" },
  aba: { label: "ABA PayWay (Card)", icon: Wallet, desc: "Visa, Mastercard, UnionPay or ABA account" },
};

const PaymentMethod = ({ selected, onSelect, settings, province, itemsTotal }) => {
  const prov = settings?.provinces.find((p) => p.name === province);
  const codProblem = codUnavailableReason(settings, province, itemsTotal);

  const methods = (settings?.payment_methods ?? []).map((id) => {
    const info = METHOD_INFO[id] ?? { label: id, icon: Wallet };
    if (id !== "cod") return { id, ...info, disabled: false };
    return {
      id,
      ...info,
      disabled: !!codProblem,
      desc:
        codProblem ??
        `Pay the courier when you receive your order. COD fee: ${prov.cod_fee ? formatCurrency(prov.cod_fee) : "Free"}. We call you to confirm first.`,
    };
  });

  return (
    <div className="space-y-3">
      {methods.map(({ id, label, desc, icon, disabled }) => {
        const Icon = icon;
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(id)}
            aria-pressed={selected === id}
            className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
              disabled
                ? "opacity-50 cursor-not-allowed border-gray-100"
                : selected === id
                ? "border-orange-600 bg-orange-50/50 shadow-sm"
                : "border-gray-100 hover:border-gray-200"
            }`}
          >
            <div className={`p-3 rounded-xl shrink-0 ${selected === id && !disabled ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-400"}`}>
              <Icon size={22} />
            </div>
            <div className="min-w-0">
              <p className="font-black text-sm text-gray-900">{label}</p>
              <p className="text-xs text-gray-500 font-medium">{desc}</p>
            </div>
          </button>
        );
      })}

      {/* What protects the customer */}
      <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl space-y-2">
        <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
          <ShieldCheck size={14} /> Your protection
        </p>
        {[
          POLICY.inspectBeforeAccept,
          selected === "cod" ? "You pay nothing until your order arrives." : POLICY.refundIfShopCancels,
        ].map((line) => (
          <p key={line} className="flex items-start gap-2 text-xs text-gray-600 leading-relaxed">
            <BadgeCheck size={14} className="text-green-600 mt-0.5 shrink-0" /> {line}
          </p>
        ))}
      </div>
    </div>
  );
};

export default PaymentMethod;
