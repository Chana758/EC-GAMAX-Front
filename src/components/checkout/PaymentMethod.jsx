import React from "react";
import { ShieldCheck, Banknote, QrCode, Wallet, BadgeCheck, Check } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";
import { policyOf } from "../../../utils/policy";
import { codUnavailableReason } from "../../../utils/mapOrder";

// The methods (and their order) come from the server: GET /settings -> payment_methods
const PaymentMethod = ({ selected, onSelect, settings, province, itemsTotal }) => {
  const prov = settings?.provinces.find((p) => p.name === province);
  const codProblem = codUnavailableReason(settings, province, itemsTotal);
  const khqr = settings?.khqr;
  const hours = khqr?.pay_within_hours ?? 24;
  const both = khqr?.dynamic && khqr?.currencies?.length > 1;

  const info = {
    khqr: {
      label: "KHQR",
      icon: QrCode,
      desc: `Scan our QR with ABA, ACLEDA, Wing or any Bakong app after you order${
        both ? ", in dollars or riel" : ""
      }. Pay within ${hours} hours; we ship once the payment arrives.`,
      badges: [
        prov?.cod_fee > 0 && "No COD fee",
        settings?.free_shipping_for_prepaid && "Free delivery",
      ].filter(Boolean),
    },
    cod: {
      label: "Cash on Delivery",
      icon: Banknote,
      desc:
        codProblem ??
        `Pay the courier in cash when your order arrives. COD fee: ${prov?.cod_fee ? formatCurrency(prov.cod_fee) : "Free"}. We call you to confirm first.`,
      disabled: !!codProblem,
      badges: [],
    },
    aba: { label: "ABA PayWay (Card)", icon: Wallet, desc: "Visa, Mastercard, UnionPay or ABA account", badges: [] },
  };

  const methods = (settings?.payment_methods ?? []).map((id) => ({ id, ...(info[id] ?? { label: id, icon: Wallet, badges: [] }) }));

  return (
    <div className="space-y-3" role="radiogroup" aria-label="Payment method">
      {methods.map(({ id, label, desc, icon, disabled, badges }) => {
        const Icon = icon;
        const isSelected = selected === id && !disabled;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onSelect(id)}
            className={`relative w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
              disabled
                ? "opacity-50 cursor-not-allowed border-gray-100"
                : isSelected
                ? "border-orange-600 bg-orange-50/50 shadow-sm"
                : "border-gray-100 hover:border-gray-200"
            }`}
          >
            <div className={`p-3 rounded-xl shrink-0 ${isSelected ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-400"}`}>
              <Icon size={22} />
            </div>
            <div className="min-w-0 flex-1 pr-6">
              <p className="font-black text-sm text-gray-900">{label}</p>
              <p className="text-xs text-gray-500 font-medium leading-relaxed">{desc}</p>
              {badges.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {badges.map((b) => (
                    <span key={b} className="text-[10px] font-black uppercase tracking-widest text-green-700 bg-green-50 px-2 py-0.5 rounded-md">
                      {b}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {/* Radio dot */}
            <span
              className={`absolute top-5 right-5 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                isSelected ? "border-orange-600 bg-orange-600" : "border-gray-300 bg-white"
              }`}
            >
              {isSelected && <Check size={12} strokeWidth={3} className="text-white" />}
            </span>
          </button>
        );
      })}

      {/* What protects the customer */}
      <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl space-y-2">
        <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500">
          <ShieldCheck size={14} /> Your protection
        </p>
        {[
          policyOf(settings).inspectBeforeAccept,
          selected === "cod" ? "You pay nothing until your order arrives." : policyOf(settings).refundIfShopCancels,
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
