import React, { useState } from "react";
import { Bell, Package, Tag, Info, CheckCheck } from "lucide-react";
import { storage } from "../../../utils/storage";
import { formatDate } from "../../../utils/formatDate";
import ToggleItem from "../../components/account/ToggleItem";

// TODO Backend: replace with notificationApi.getMyNotifications().
// Seeded once into localStorage so the feed feels populated on first visit,
// but every read/write after that goes through `storage` like the rest
// of the app's mock persistence (orders, addresses, cart).
const DEFAULT_NOTIFICATIONS = [
  {
    id: 1,
    type: "order",
    title: "Order Shipped",
    message: "Your order is on its way and should arrive within 1–3 business days.",
    date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6h ago
    read: false,
  },
  {
    id: 2,
    type: "promo",
    title: "Weekend Flash Sale",
    message: "Up to 20% off selected Graphics Cards and Power Supplies. Ends Sunday.",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1d ago
    read: false,
  },
  {
    id: 3,
    type: "system",
    title: "Welcome to GAMMAX",
    message: "Your account was created successfully. Happy shopping!",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3d ago
    read: true,
  },
];

const ICONS = { order: Package, promo: Tag, system: Info };
const ICON_STYLE = {
  order: "bg-blue-50 text-blue-600",
  promo: "bg-orange-50 text-orange-600",
  system: "bg-gray-100 text-gray-500",
};

const NotificationsTab = () => {
  const [prefs, setPrefs] = useState(() =>
    storage.get("notificationPrefs", { email: true, promo: true })
  );
  const [notifications, setNotifications] = useState(() =>
    storage.get("notifications", DEFAULT_NOTIFICATIONS)
  );

  const togglePref = (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    storage.set("notificationPrefs", updated);
  };

  const markAsRead = (id) => {
    const updated = notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updated);
    storage.set("notifications", updated);
  };

  const markAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    storage.set("notifications", updated);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <h3 className="text-xl font-black uppercase italic mb-8">Notifications</h3>

      {/* Preferences */}
      <div className="space-y-4 mb-10">
        <ToggleItem
          label="Email Notifications"
          desc="Get updates about your orders via email"
          checked={prefs.email}
          onChange={() => togglePref("email")}
        />
        <ToggleItem
          label="Promotion Alerts"
          desc="Receive news about sales and new gear"
          checked={prefs.promo}
          onChange={() => togglePref("promo")}
        />
      </div>

      {/* Feed */}
      <div className="border-t border-gray-100 pt-8">
        <div className="flex items-center justify-between mb-5">
          <h4 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
            <Bell size={14} className="text-orange-600" /> Recent Activity
            {unreadCount > 0 && (
              <span className="bg-orange-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-black">
                {unreadCount}
              </span>
            )}
          </h4>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-orange-600 hover:text-orange-700 transition-colors"
            >
              <CheckCheck size={13} /> Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <p className="text-sm text-gray-400 font-medium py-10 text-center">
            You're all caught up — no notifications yet.
          </p>
        ) : (
          <div className="space-y-2">
            {notifications
              .slice()
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map((n) => {
                const Icon = ICONS[n.type] || Info;
                return (
                  <button
                    key={n.id}
                    onClick={() => !n.read && markAsRead(n.id)}
                    className={`w-full flex items-start gap-4 p-5 rounded-2xl border text-left transition-all ${
                      n.read
                        ? "border-gray-50 bg-white"
                        : "border-orange-100 bg-orange-50/40 hover:border-orange-200"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl shrink-0 ${ICON_STYLE[n.type]}`}>
                      <Icon size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm text-gray-900">{n.title}</p>
                        {!n.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-orange-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        {n.message}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">
                        {formatDate(n.date)}
                      </p>
                    </div>
                  </button>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsTab;