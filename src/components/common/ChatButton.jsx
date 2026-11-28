import { useState } from "react";
import { MessageCircle, Send, Phone, X } from "lucide-react";
import useShopSettings from "../../hooks/useShopSettings";

// Round chat button in the corner of the shop pages: Telegram and/or a phone call,
// from the shop settings (SHOP_TELEGRAM_URL, SHOP_CONTACT_PHONE). Hidden when neither is set.
const ChatButton = () => {
  const { settings } = useShopSettings();
  const [open, setOpen] = useState(false);
  const telegram = settings?.contact?.telegram;
  const phone = settings?.contact?.phone;

  if (!telegram && !phone) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[90] flex flex-col items-end gap-3 print:hidden">
      {open && (
        <div className="w-64 rounded-2xl border border-gray-100 bg-white p-2 shadow-2xl shadow-gray-900/15">
          <p className="px-3 pb-2 pt-1 text-xs font-bold text-gray-500">Questions? Talk to us</p>
          {telegram && (
            <a href={telegram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-800 hover:bg-sky-50">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sky-500 text-white"><Send size={16} /></span>
              Chat on Telegram
            </a>
          )}
          {phone && (
            <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-800 hover:bg-orange-50">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-600 text-white"><Phone size={16} /></span>
              Call {phone}
            </a>
          )}
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat options" : "Chat with us"}
        className="grid h-14 w-14 place-items-center rounded-full bg-orange-600 text-white shadow-xl shadow-orange-600/30 transition-transform hover:scale-105 active:scale-95"
      >
        {open ? <X size={22} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
};

export default ChatButton;
