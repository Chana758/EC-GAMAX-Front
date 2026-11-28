import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";
import { storage } from "../../../utils/storage";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hasChosen = storage.get("cookieConsent", null);
    if (hasChosen === null) {
      const timer = setTimeout(() => setVisible(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleChoice = (choice) => {
    storage.set("cookieConsent", choice);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[190] p-4 md:p-6 animate-in slide-in-from-bottom-4 fade-in duration-500">
      <div className="max-w-3xl mx-auto bg-gray-950 text-white rounded-[2rem] shadow-2xl border border-white/10 p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="p-3 bg-orange-600/20 rounded-2xl text-orange-500 shrink-0">
          <Cookie size={22} />
        </div>

        <div className="flex-1">
          <p className="text-sm text-gray-300 leading-relaxed">
            We keep your login, cart and language in your browser so the shop works. We don't use advertising trackers. Read our{" "}
            <Link to="/privacy" className="text-orange-500 underline underline-offset-4 hover:text-orange-400">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        {/* Only cookies the site needs to work, so there is nothing to accept or refuse: one button */}
        <button
          onClick={() => handleChoice("ok")}
          className="w-full sm:w-auto shrink-0 px-8 py-3 rounded-xl text-[11px] font-black uppercase tracking-widest bg-orange-600 hover:bg-orange-500 text-white transition-all"
        >
          OK
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;