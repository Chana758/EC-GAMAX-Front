import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, XCircle, Info } from "lucide-react";

const VARIANTS = {
  success: { icon: CheckCircle2, bg: "bg-green-50", text: "text-green-600" },
  error: { icon: XCircle, bg: "bg-red-50", text: "text-red-600" },
  info: { icon: Info, bg: "bg-blue-50", text: "text-blue-600" },
};

const Toast = ({ message, variant = "success", onClose, duration = 3000 }) => {
  const { icon: Icon, bg, text } = VARIANTS[variant];

  useEffect(() => {
    if (!duration) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return createPortal(
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl animate-in slide-in-from-bottom-4 fade-in duration-300 max-w-[calc(100vw-2rem)] mx-4 ${bg}`}
    >
      <Icon size={18} className={`shrink-0 ${text}`} />
      <p className={`text-sm font-bold ${text} line-clamp-2`}>{message}</p>
    </div>,
    document.body
  );
};

export default Toast;