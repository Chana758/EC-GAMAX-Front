import React, { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { isValidEmail } from "../../../utils/validateForm";
import { storage } from "../../../utils/storage";

// TODO Backend: replace with stockAlertApi.subscribe({ productId, email }).
// A real backend would email the person once inventory is replenished;
// here we just persist the request so it isn't silently lost.
const NotifyMeForm = ({ productId }) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(() => {
    const alerts = storage.get("stockAlerts", []);
    return alerts.some((a) => a.productId === productId);
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    const alerts = storage.get("stockAlerts", []);
    const alreadyExists = alerts.some(
      (a) => a.productId === productId && a.email.toLowerCase() === email.toLowerCase()
    );

    if (!alreadyExists) {
      alerts.push({ productId, email, date: new Date().toISOString() });
      storage.set("stockAlerts", alerts);
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-3.5 mb-10">
        <CheckCircle2 size={16} className="text-green-600 shrink-0" />
        <p className="text-xs font-bold text-green-700">
          We'll email you as soon as this is back in stock.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mb-10">
      <div className="flex items-center gap-2 mb-3">
        <Bell size={14} className="text-orange-600" />
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
          Notify me when back in stock
        </p>
      </div>
      <div className="flex gap-2">
        <input
          type="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 min-w-0 bg-gray-50 border-2 border-gray-100 focus:border-orange-500 rounded-xl px-4 py-3 text-sm font-bold outline-none transition-all"
        />
        <button
          type="submit"
          className="shrink-0 bg-gray-900 hover:bg-black text-white px-5 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
        >
          Notify Me
        </button>
      </div>
      {error && <p className="text-[11px] font-bold text-red-500 mt-2">{error}</p>}
    </form>
  );
};

export default NotifyMeForm;