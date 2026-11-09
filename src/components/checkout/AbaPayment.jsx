import React, { useState } from "react";
import { Wallet, ShieldCheck, Loader2, CheckCircle2, ArrowRight } from "lucide-react";

// TODO Backend: real flow is —
//   1. POST /api/orders/pending { items, address, total } -> server creates
//      a PayWay transaction via their API and returns a checkout_url.
//   2. window.location.href = checkout_url  (leaves our site entirely;
//      PayWay's own hosted page collects card/KHQR/ABA account details —
//      we never touch that data, so there's nothing to build here beyond
//      the redirect itself).
//   3. PayWay redirects back to a return_url we specify (e.g.
//      /order-success?ref=...) once payment completes, and separately
//      calls our webhook to confirm the charge server-side.
// The "processing" delay below stands in for that round trip so the
// checkout flow feels complete without a live backend yet.
const AbaPayment = ({ total, onConfirmed }) => {
  const [stage, setStage] = useState("intro"); // intro -> redirecting -> confirmed

  const handleContinue = () => {
    setStage("redirecting");
    setTimeout(() => {
      setStage("confirmed");
      setTimeout(() => onConfirmed?.(), 700);
    }, 2000);
  };

  if (stage === "confirmed") {
    return (
      <div className="text-center py-6">
        <CheckCircle2 size={56} className="text-green-500 mx-auto mb-4 animate-in zoom-in duration-300" />
        <h3 className="text-xl font-black uppercase italic tracking-tighter text-gray-900 mb-1">
          Payment Approved
        </h3>
        <p className="text-sm text-gray-500">Placing your order now...</p>
      </div>
    );
  }

  if (stage === "redirecting") {
    return (
      <div className="text-center py-10">
        <Loader2 size={40} className="text-orange-600 mx-auto mb-5 animate-spin" />
        <h3 className="text-lg font-black uppercase italic tracking-tighter text-gray-900 mb-1">
          Connecting to ABA PayWay...
        </h3>
        <p className="text-sm text-gray-500">Please don't close this window.</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="w-20 h-20 mx-auto bg-red-50 rounded-3xl flex items-center justify-center mb-6">
        <Wallet size={36} className="text-red-600" />
      </div>

      <h3 className="text-xl font-black uppercase italic tracking-tighter mb-2 text-gray-900">
        Pay with ABA PayWay
      </h3>
      <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
        You'll be taken to ABA's secure checkout page to pay by card, KHQR, or your ABA account.
      </p>

      <div className="bg-gray-50 rounded-2xl p-6 mb-6">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">
          Total Payable
        </p>
        <p className="text-4xl font-black text-red-600 italic tracking-tighter">
          ${total.toFixed(2)}
        </p>
      </div>

      <button
        onClick={handleContinue}
        className="w-full bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all flex items-center justify-center gap-2"
      >
        Continue to ABA PayWay <ArrowRight size={16} />
      </button>

      <div className="flex items-center justify-center gap-2 text-[11px] text-gray-400 font-bold mt-5">
        <ShieldCheck size={14} className="text-green-500" />
        We never see or store your card details
      </div>
    </div>
  );
};

export default AbaPayment;