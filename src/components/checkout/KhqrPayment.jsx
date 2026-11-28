import React, { useEffect, useState } from "react";
import BakongKhqr from "./BakongKhqr";
import { QrCode, Copy, Check, Download, Clock, Loader2 } from "lucide-react";
import shopQr from "../../assets/Images/QR.jpg";
import orderApi from "../../api/orderApi";
import useShopSettings from "../../hooks/useShopSettings";
import { mapOrder } from "../../../utils/mapOrder";
import { formatCurrency, formatPayment } from "../../../utils/formatCurrency";
import getErrorMessage from "../../../utils/getErrorMessage";

// "23h 05m left" / "12m left"
const timeLeft = (due) => {
  const ms = new Date(due).getTime() - Date.now();
  if (ms <= 0) return "time is up";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m left` : `${m}m left`;
};

const formatDue = (due) =>
  new Date(due).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const CopyButton = ({ text, label }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked: the text is still visible to copy by hand
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label}`}
      className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-orange-600 hover:text-orange-700 bg-orange-50 px-2 py-1 rounded-lg"
    >
      {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy"}
    </button>
  );
};

/**
 * Without Bakong set up: the shop's printed QR, the exact amount, the order number
 * as the remark, then "I've paid". Staff check the bank app and confirm the order.
 */
const StaticKhqr = ({ order, onUpdated, khqr }) => {
  const [reference, setReference] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [, setTick] = useState(0);

  // Refresh the "time left" every minute
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60000);
    return () => clearInterval(t);
  }, []);

  const amount = formatPayment(order.paymentAmount ?? order.total, order.paymentCurrency ?? "USD");
  const amountPlain =
    order.paymentCurrency === "KHR" ? String(Math.round(order.paymentAmount)) : Number(order.total).toFixed(2);

  const handlePaid = async () => {
    setSending(true);
    setError("");
    try {
      onUpdated?.(mapOrder(await orderApi.reportPayment(order.orderNumber, reference.trim())));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="text-center">
      <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full mb-4">
        <QrCode size={12} /> Pay with KHQR
      </div>

      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Amount to pay</p>
      <div className="flex items-center justify-center gap-2 mb-1">
        <p className="text-3xl sm:text-4xl font-black text-red-600 tracking-tighter">{amount}</p>
        <CopyButton text={amountPlain} label="amount" />
      </div>
      {order.paymentCurrency === "KHR" && (
        <p className="text-xs text-gray-400 font-medium mb-5">= {formatCurrency(order.total)}</p>
      )}

      <div className="mx-auto w-60 p-3 bg-white border-2 border-gray-100 rounded-2xl shadow-sm mb-2">
        <img src={shopQr} alt={`KHQR for ${khqr?.account_name ?? "GAMMAX"}`} className="w-full h-auto rounded-lg" />
      </div>
      {khqr?.account_name && (
        <p className="text-xs font-bold text-gray-700 mb-1">
          {khqr.account_name}
          {khqr.bank ? ` · ${khqr.bank}` : ""}
        </p>
      )}
      <a
        href={shopQr}
        download={`GAMMAX-KHQR-${order.orderNumber}.jpg`}
        className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gray-500 hover:text-orange-600 mb-6"
      >
        <Download size={13} /> Save QR image
      </a>

      {/* Steps */}
      <ol className="text-left space-y-3 p-4 bg-gray-50 border border-gray-100 rounded-2xl mb-4">
        <li className="flex gap-3 text-xs text-gray-600 leading-relaxed">
          <span className="shrink-0 w-5 h-5 rounded-full bg-gray-900 text-white text-[10px] font-black flex items-center justify-center">1</span>
          <span>
            Open ABA, ACLEDA, Wing or any Bakong app and scan the QR. On your phone? Tap <b>Save QR image</b>, then
            choose it from your photos in the app.
          </span>
        </li>
        <li className="flex gap-3 text-xs text-gray-600 leading-relaxed">
          <span className="shrink-0 w-5 h-5 rounded-full bg-gray-900 text-white text-[10px] font-black flex items-center justify-center">2</span>
          <span>
            Enter exactly <b className="text-gray-900">{amount}</b>.
          </span>
        </li>
        <li className="flex gap-3 text-xs text-gray-600 leading-relaxed">
          <span className="shrink-0 w-5 h-5 rounded-full bg-gray-900 text-white text-[10px] font-black flex items-center justify-center">3</span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            In the remark, write your order number <b className="text-gray-900">{order.orderNumber}</b>
            <CopyButton text={order.orderNumber} label="order number" />
          </span>
        </li>
        <li className="flex gap-3 text-xs text-gray-600 leading-relaxed">
          <span className="shrink-0 w-5 h-5 rounded-full bg-gray-900 text-white text-[10px] font-black flex items-center justify-center">4</span>
          <span>Come back and tap <b>I've paid</b>. We confirm your order as soon as we see the payment.</span>
        </li>
      </ol>

      {order.paymentDueAt && (
        <p className="flex items-center justify-center gap-1.5 text-xs font-bold text-gray-500 mb-4">
          <Clock size={13} className="text-orange-600" />
          Pay before {formatDue(order.paymentDueAt)} ({timeLeft(order.paymentDueAt)})
        </p>
      )}

      <input
        type="text"
        value={reference}
        onChange={(e) => setReference(e.target.value)}
        maxLength={100}
        placeholder="Transaction ID from your bank app (optional)"
        aria-label="Transaction ID (optional)"
        className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-4 py-3 text-sm text-gray-900 outline-none focus:border-orange-600 mb-3"
      />

      {error && <p className="text-xs font-bold text-red-500 mb-3">{error}</p>}

      <button
        type="button"
        onClick={handlePaid}
        disabled={sending}
        className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] transition-all"
      >
        {sending && <Loader2 size={14} className="animate-spin" />}
        I've paid
      </button>

      <p className="text-[11px] text-gray-400 mt-4 leading-relaxed">
        Not paid in time? The order is cancelled automatically and nothing is charged.
      </p>
    </div>
  );
};

/**
 * Pay a KHQR order. With Bakong set up (settings.khqr.dynamic) the customer gets a QR
 * with the amount already in it and the page confirms by itself; otherwise the static QR.
 * onUpdated(order) gets the order once it is paid or reported.
 */
const KhqrPayment = ({ order, onUpdated }) => {
  const { settings } = useShopSettings();
  const [fallback, setFallback] = useState(false);

  if (!settings) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 size={24} className="animate-spin text-gray-300" />
      </div>
    );
  }

  if (settings.khqr?.dynamic && !fallback) {
    return <BakongKhqr order={order} onUpdated={onUpdated} khqr={settings.khqr} onUnavailable={() => setFallback(true)} />;
  }

  return <StaticKhqr order={order} onUpdated={onUpdated} khqr={settings.khqr} />;
};

export default KhqrPayment;
