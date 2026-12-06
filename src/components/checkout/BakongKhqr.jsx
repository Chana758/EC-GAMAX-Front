import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { Download, Loader2, RefreshCw, CheckCircle2, Clock, ChevronDown } from "lucide-react";
import orderApi from "../../api/orderApi";
import { mapOrder } from "../../../utils/mapOrder";
import { formatCurrency, formatPayment } from "../../../utils/formatCurrency";
import getErrorMessage from "../../../utils/getErrorMessage";

// Asks the shop's server; the server asks Bakong at most every 30 s for everyone (100 requests a day)
const POLL_MS = 5000;
const KEEP_ASKING_MS = 5 * 60 * 1000; // after the QR expired, a late payment can still show up
const KHQR_RED = "#E1232E";

// 14:59
const mmss = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

// Currency sign in the middle of the QR, as on printed KHQR stickers.
// Drawn on a canvas (a PNG), so "Save QR image" can read the QR back on every browser.
const badges = {};
const centerBadge = (currency) => {
  if (!badges[currency]) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.arc(64, 64, 64, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#111111";
    g.beginPath();
    g.arc(64, 64, 54, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#FFFFFF";
    g.font = `bold ${currency === "KHR" ? 64 : 70}px Arial, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(currency === "KHR" ? "៛" : "$", 64, 68);
    badges[currency] = c.toDataURL("image/png");
  }
  return badges[currency];
};

// Rounded rectangle path (older Safari has no roundRect)
const roundedRect = (g, x, y, w, h, r) => {
  g.beginPath();
  if (g.roundRect) g.roundRect(x, y, w, h, r);
  else g.rect(x, y, w, h);
};

// The whole card as a PNG: easy to pick from the photo gallery in a bank app
const cardImage = (qrCanvas, data) => {
  const W = 600;
  const H = 820;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#F3F4F6";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#FFFFFF";
  roundedRect(g, 40, 40, W - 80, H - 80, 28);
  g.fill();
  g.save();
  roundedRect(g, 40, 40, W - 80, 90, [28, 28, 0, 0]);
  g.clip();
  g.fillStyle = KHQR_RED;
  g.fillRect(40, 40, W - 80, 90);
  g.restore();
  g.fillStyle = "#FFFFFF";
  g.font = "bold 34px Arial, sans-serif";
  g.textAlign = "center";
  g.fillText("KHQR", W / 2, 98);
  g.textAlign = "left";
  g.fillStyle = "#6B7280";
  g.font = "22px Arial, sans-serif";
  g.fillText(data.merchant_name, 80, 180);
  g.fillStyle = "#111827";
  g.font = "bold 44px Arial, sans-serif";
  g.fillText(formatPayment(data.amount, data.currency), 80, 235);
  g.setLineDash([10, 8]);
  g.strokeStyle = "#E5E7EB";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(40, 270);
  g.lineTo(W - 40, 270);
  g.stroke();
  g.drawImage(qrCanvas, 110, 300, 380, 380);
  g.fillStyle = "#9CA3AF";
  g.font = "20px Arial, sans-serif";
  g.textAlign = "center";
  g.fillText(`Order ${data.bill_number}`, W / 2, 730);
  return c;
};

const BakongKhqr = ({ order, onUpdated, khqr, onUnavailable }) => {
  const navigate = useNavigate();
  const number = order.orderNumber;
  // Only the currencies the shop's account takes (settings.khqr.currencies)
  const currencies = khqr?.currencies?.length ? khqr.currencies : ["USD", "KHR"];
  const [currency, setCurrency] = useState(
    () => [order.paymentCurrency, khqr?.currency].find((c) => currencies.includes(c)) ?? currencies[0]
  );
  const [round, setRound] = useState(0); // +1 = ask for a new QR
  const [result, setResult] = useState(null); // { key, data } | { key, error }
  const [status, setStatus] = useState("unpaid"); // unpaid | paid | problem | unknown
  const [now, setNow] = useState(() => Date.now());
  const [showReport, setShowReport] = useState(false);
  const [reference, setReference] = useState("");
  const [sending, setSending] = useState(false);
  const [reportError, setReportError] = useState("");
  const qrRef = useRef(null);

  // Parent callbacks change on every render: keep the latest without restarting effects
  const callbacks = useRef({ onUpdated, onUnavailable });
  useEffect(() => {
    callbacks.current = { onUpdated, onUnavailable };
  });

  const key = `${currency}:${round}`;
  const loading = result?.key !== key;
  const data = !loading ? result.data : null;
  const loadError = !loading ? result.error : "";
  const expiresAt = data ? new Date(data.expires_at).getTime() : 0;
  const expired = data ? now >= expiresAt : false;

  // Get the QR for this currency (the server gives back the same one while it is fresh)
  useEffect(() => {
    let alive = true;
    orderApi
      .khqr(number, currency)
      .then((d) => alive && setResult({ key, data: d }))
      .catch(async (err) => {
        if (!alive) return;
        const code = err?.response?.status;
        if (code === 404) {
          callbacks.current.onUnavailable?.(); // Bakong switched off: static QR instead
          return;
        }
        setResult({ key, error: getErrorMessage(err) });
        if (code === 422) {
          // Paid or cancelled meanwhile: show the order as it is now
          try {
            const latest = mapOrder(await orderApi.get(number));
            callbacks.current.onUpdated?.(latest);
            if (latest.paymentStatus === "paid") {
              navigate(`/payment-success/${number}`, { replace: true });
            }
          } catch {
            // the message above is enough
          }
        }
      });
    return () => {
      alive = false;
    };
  }, [number, currency, key, navigate]);

  // Countdown
  useEffect(() => {
    if (!data || status === "paid") return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [data, status]);

  // Ask the server every few seconds (and right away when the customer comes back from the bank app)
  useEffect(() => {
    if (!data || status === "paid" || status === "problem") return;
    let stopped = false;
    let timer;

    const check = async () => {
      clearTimeout(timer);
      if (stopped) return;
      if (Date.now() > new Date(data.expires_at).getTime() + KEEP_ASKING_MS) return; // the server keeps checking
      if (document.visibilityState === "visible") {
        try {
          const res = await orderApi.checkKhqr(number);
          if (stopped) return;
          setStatus(res.status);
          if (res.status === "paid") {
            setTimeout(() => {
              callbacks.current.onUpdated?.(mapOrder(res.order));
              navigate(`/payment-success/${number}`, { replace: true });
            }, 1000);
            return;
          }
          if (res.status === "problem" || !res.order?.awaits_payment) {
            // Money to check by staff, or the order changed (confirmed / cancelled by the shop)
            callbacks.current.onUpdated?.(mapOrder(res.order));
            return;
          }
        } catch {
          // network blip: next round
        }
      }
      if (!stopped) timer = setTimeout(check, POLL_MS);
    };

    const onVisible = () => document.visibilityState === "visible" && check();
    timer = setTimeout(check, POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [data, status, number, navigate]);

  const saveImage = async () => {
    const canvas = qrRef.current;
    if (!canvas || !data) return;
    const name = `GAMMAX-KHQR-${data.bill_number}.png`;
    let blob = null;
    try {
      blob = await new Promise((resolve) => cardImage(canvas, data).toBlob(resolve, "image/png"));
    } catch {
      // very old browser: nothing to save, the QR is still on screen
    }
    if (!blob) return;
    const file = new File([blob], name, { type: "image/png" });
    // Phones: the share sheet has "Save image"; computers: a normal download
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `KHQR ${data.bill_number}` });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleReported = async () => {
    setSending(true);
    setReportError("");
    try {
      onUpdated?.(mapOrder(await orderApi.reportPayment(number, reference.trim())));
    } catch (err) {
      setReportError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  if (status === "paid") {
    return (
      <div className="py-10 text-center" role="status">
        <CheckCircle2 size={56} className="mx-auto mb-4 text-green-500" />
        <p className="text-xl font-black uppercase italic tracking-tighter text-gray-900">Payment received</p>
        <p className="mt-1 text-sm text-gray-500">Thank you! Your order {number} is confirmed.</p>
      </div>
    );
  }

  return (
    <div className="text-center">
      {/* Currency: the customer's account may be in dollars or riel */}
      {currencies.length > 1 && (
        <div className="mx-auto mb-5 inline-flex rounded-xl bg-gray-100 p-1" role="radiogroup" aria-label="Pay in">
          {currencies.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={currency === c}
              onClick={() => setCurrency(c)}
              className={`rounded-lg px-4 py-2 text-[11px] font-black uppercase tracking-widest transition-all ${
                currency === c ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {c === "KHR" ? "Riel ៛" : "Dollar $"}
            </button>
          ))}
        </div>
      )}

      {/* KHQR card */}
      <div className="mx-auto w-full max-w-[290px] overflow-hidden rounded-2xl bg-white text-left shadow-xl shadow-gray-900/10 ring-1 ring-gray-100">
        <div className="flex h-12 items-center justify-center" style={{ backgroundColor: KHQR_RED }}>
          <span className="text-lg font-black tracking-[0.25em] text-white">KHQR</span>
        </div>
        <div className="px-6 pb-3 pt-4">
          <p className="truncate text-xs font-medium text-gray-500">{data?.merchant_name ?? khqr?.merchant_name ?? "GAMMAX"}</p>
          <p className="text-2xl font-black tracking-tight text-gray-900">
            {data ? formatPayment(data.amount, data.currency) : <span className="text-gray-300">…</span>}
          </p>
        </div>
        <div className="border-t-2 border-dashed border-gray-200" />
        <div className="relative flex aspect-square items-center justify-center p-5">
          {data && (
            <QRCodeCanvas
              ref={qrRef}
              value={data.qr}
              size={480}
              level="Q"
              marginSize={0}
              imageSettings={{ src: centerBadge(data.currency), height: 64, width: 64, excavate: true }}
              title={`KHQR for order ${number}`}
              style={{ width: "100%", height: "100%" }}
              className={`transition ${expired ? "opacity-10 blur-[2px]" : ""}`}
            />
          )}
          {loading && <Loader2 size={28} className="absolute animate-spin text-gray-300" />}
          {loadError && <p className="absolute inset-6 flex items-center justify-center text-xs font-bold text-red-500">{loadError}</p>}
          {data && expired && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <p className="text-sm font-black text-gray-800">This QR expired</p>
              <button
                type="button"
                onClick={() => setRound((r) => r + 1)}
                className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2.5 text-[11px] font-black uppercase tracking-widest text-white hover:bg-orange-600"
              >
                <RefreshCw size={14} /> New QR
              </button>
            </div>
          )}
        </div>
      </div>

      {data && currency === "KHR" && data.exchange_rate && (
        <p className="mt-3 text-[11px] font-medium text-gray-400">
          = {formatCurrency(order.total - (order.amountPaid ?? 0))} at {Number(data.exchange_rate).toLocaleString("en-US")} ៛ per $1
        </p>
      )}

      {data && !expired && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500">
            <Clock size={13} className="text-orange-600" /> QR valid for {mmss(expiresAt - now)}
          </span>
          <button type="button" onClick={saveImage} className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-orange-600">
            <Download size={13} /> Save QR image
          </button>
        </div>
      )}

      {/* Waiting for the money */}
      <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-gray-50 px-4 py-3 text-xs font-bold text-gray-600" aria-live="polite">
        {status === "problem" ? (
          <span className="text-blue-700">We received a payment that doesn't match this QR. Our team will check it and contact you.</span>
        ) : (
          <>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
            </span>
            {status === "unknown"
              ? "Can't confirm automatically right now. Paid? Tap below to tell us, we'll check it."
              : "Waiting for your payment. This page updates by itself."}
          </>
        )}
      </div>

      <ol className="mt-4 space-y-2.5 text-left">
        {[
          <>Open <b>ABA, ACLEDA, Wing</b> or any Bakong bank app and scan the QR.</>,
          <>On this phone? Tap <b>Save QR image</b>, then in the app choose scan from your photos.</>,
          <>The amount is already filled in. Check it and confirm the payment.</>,
        ].map((text, i) => (
          <li key={i} className="flex gap-3 text-xs leading-relaxed text-gray-600">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[10px] font-black text-white">{i + 1}</span>
            <span>{text}</span>
          </li>
        ))}
      </ol>

      {/* Fallback: paid but the page did not pick it up */}
      <div className="mt-5 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={() => setShowReport((s) => !s)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-400 hover:text-orange-600"
          aria-expanded={showReport}
        >
          Paid, but this page didn't update? <ChevronDown size={12} className={showReport ? "rotate-180" : ""} />
        </button>
        {showReport && (
          <div className="mt-3 space-y-2">
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              maxLength={100}
              placeholder="Transaction ID from your bank app (optional)"
              aria-label="Transaction ID (optional)"
              className="w-full rounded-xl border-2 border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none focus:border-orange-600"
            />
            {reportError && <p className="text-xs font-bold text-red-500">{reportError}</p>}
            <button
              type="button"
              onClick={handleReported}
              disabled={sending}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gray-900 py-3.5 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-orange-600 disabled:opacity-50"
            >
              {sending && <Loader2 size={14} className="animate-spin" />}
              Tell the shop I've paid
            </button>
          </div>
        )}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-gray-400">
        Not paid in time? The order is cancelled automatically and nothing is charged.
      </p>
    </div>
  );
};

export default BakongKhqr;