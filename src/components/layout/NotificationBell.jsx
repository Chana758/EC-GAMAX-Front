import React, { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import notificationApi from "../../api/notificationApi";
import useClickOutside from "../../hooks/useClickOutside";
import useUnreadNotifications, { setUnread } from "../../hooks/useUnreadNotifications";
import { NOTIFICATION_EVENTS, DEFAULT_EVENT, timeAgo } from "../../../utils/notificationEvents";

// Desktop header bell: the number of unread order updates, and the latest ones in a dropdown.
const NotificationBell = () => {
  const navigate = useNavigate();
  const unread = useUnreadNotifications();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(null); // null = loading
  const [error, setError] = useState(false);
  const ref = useRef(null);

  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close);

  const toggle = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    setError(false);
    setItems(null);
    try {
      const res = await notificationApi.list(1);
      setItems(res.data.slice(0, 6));
      setUnread(res.meta.unread);
    } catch {
      setError(true);
      setItems([]);
    }
  };

  const openItem = async (n) => {
    setOpen(false);
    if (!n.read_at) {
      setUnread(unread - 1);
      notificationApi.markRead(n.id).catch(() => {});
    }
    if (n.url) navigate(n.url);
  };

  const readAll = async () => {
    setUnread(0);
    setItems((list) => list?.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
    notificationApi.markAllRead().catch(() => {});
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={toggle}
        className="relative p-2 text-gray-800 hover:text-orange-600 transition-colors"
        title="Notifications"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
      >
        <Bell size={24} strokeWidth={2.5} />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 bg-orange-600 text-white text-[9px] rounded-full flex items-center justify-center font-black ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-4 w-[22rem] bg-white rounded-3xl shadow-2xl shadow-gray-900/10 ring-1 ring-gray-100 overflow-hidden z-[120]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <p className="text-xs font-black uppercase tracking-widest text-gray-900">Notifications</p>
            {unread > 0 && (
              <button onClick={readAll} className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-orange-600 hover:text-orange-700">
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[24rem] overflow-y-auto">
            {items === null ? (
              <div className="py-10 flex justify-center"><Loader2 size={20} className="animate-spin text-gray-300" /></div>
            ) : items.length === 0 ? (
              <p className="py-10 px-6 text-center text-xs font-medium text-gray-400">
                {error ? "Couldn't load your notifications." : "No notifications yet. Order updates will show up here."}
              </p>
            ) : (
              items.map((n) => {
                const { icon: Icon, cls } = NOTIFICATION_EVENTS[n.event] ?? DEFAULT_EVENT;
                return (
                  <button
                    key={n.id}
                    onClick={() => openItem(n)}
                    className={`w-full flex items-start gap-3 px-5 py-3.5 text-left border-b border-gray-50 last:border-0 transition-colors ${
                      n.read_at ? "hover:bg-gray-50" : "bg-orange-50/40 hover:bg-orange-50"
                    }`}
                  >
                    <span className={`p-2 rounded-xl shrink-0 ${cls}`}><Icon size={15} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-[13px] font-bold text-gray-900 truncate">{n.title}</span>
                        {!n.read_at && <span className="w-1.5 h-1.5 rounded-full bg-orange-600 shrink-0" />}
                      </span>
                      <span className="block text-xs text-gray-500 leading-snug line-clamp-2 mt-0.5">{n.message}</span>
                      <span className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mt-1">{timeAgo(n.created_at)}</span>
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <button
            onClick={() => { setOpen(false); navigate("/settings?tab=notifications"); }}
            className="w-full py-3.5 text-[11px] font-black uppercase tracking-widest text-gray-600 hover:text-orange-600 bg-gray-50/60 border-t border-gray-100"
          >
            See all & Telegram settings
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
