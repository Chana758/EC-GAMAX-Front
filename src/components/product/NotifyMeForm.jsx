import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Bell, CheckCircle2 } from "lucide-react";
import { isValidEmail } from "../../../utils/validateForm";
import productExtrasApi from "../../api/productExtrasApi";
import getErrorMessage from "../../../utils/getErrorMessage";

// Sold out: leave an email, and the shop emails it once when this option is back in stock
const NotifyMeForm = ({ slug, variantId }) => {
  const user = useSelector((s) => s.auth.user);
  const [email, setEmail] = useState(user?.email ?? "");
  const [error, setError] = useState("");
  const [done, setDone] = useState(null); // { variantId, message }
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isValidEmail(email)) return setError("Please enter a valid email address.");

    setSending(true);
    try {
      const res = await productExtrasApi.notifyMe(slug, { email: email.trim(), variant_id: variantId ?? null });
      setDone({ variantId, message: res.message });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  // Another option picked after subscribing: show the form again for that one
  if (done && done.variantId === variantId) {
    return (
      <div className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl px-4 py-3.5 mb-10">
        <CheckCircle2 size={16} className="text-green-600 shrink-0" />
        <p className="text-xs font-bold text-green-700">{done.message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mb-10">
      <div className="flex items-center gap-2 mb-3">
        <Bell size={14} className="text-orange-600" />
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Email me when it's back in stock</p>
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
          disabled={sending}
          className="shrink-0 bg-gray-900 hover:bg-black text-white px-5 rounded-xl text-xs font-black uppercase tracking-widest transition-colors disabled:opacity-60"
        >
          {sending ? "…" : "Notify Me"}
        </button>
      </div>
      {error && <p className="text-[11px] font-bold text-red-500 mt-2">{error}</p>}
    </form>
  );
};

export default NotifyMeForm;
