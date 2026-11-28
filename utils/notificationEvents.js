import { Package, CheckCircle2, Truck, PackageCheck, XCircle, Clock, Bell, MessageCircleQuestion } from "lucide-react";

// How each order notification looks (event names come from the API: OrderUpdate::*)
export const NOTIFICATION_EVENTS = {
  placed: { icon: Package, cls: "bg-blue-50 text-blue-600" },
  confirmed: { icon: CheckCircle2, cls: "bg-green-50 text-green-600" },
  shipped: { icon: Truck, cls: "bg-orange-50 text-orange-600" },
  delivered: { icon: PackageCheck, cls: "bg-emerald-50 text-emerald-600" },
  cancelled: { icon: XCircle, cls: "bg-red-50 text-red-500" },
  payment_reminder: { icon: Clock, cls: "bg-amber-50 text-amber-600" },
  question_answered: { icon: MessageCircleQuestion, cls: "bg-violet-50 text-violet-600" },
};
export const DEFAULT_EVENT = { icon: Bell, cls: "bg-gray-100 text-gray-500" };

// "just now", "5 min ago", "3 h ago", "2 d ago", then the date
export const timeAgo = (iso) => {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
