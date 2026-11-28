import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Bell, CheckCheck, Mail, Send, Loader2, CheckCircle2, ExternalLink } from "lucide-react";
import notificationApi from "../../api/notificationApi";
import { setUnread } from "../../hooks/useUnreadNotifications";
import getErrorMessage from "../../../utils/getErrorMessage";
import { NOTIFICATION_EVENTS, DEFAULT_EVENT, timeAgo } from "../../../utils/notificationEvents";

// Settings → Notifications: where order updates go (email, Telegram) and every update so far.

const CONNECT_WAIT_MS = 2 * 60 * 1000; // stop waiting for "Start" after 2 minutes

const TelegramCard = () => {
  const [status, setStatus] = useState(null); // null = loading
  const [waiting, setWaiting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const waitUntil = useRef(0);

  useEffect(() => {
    let alive = true;
    notificationApi
      .telegram()
      .then((s) => alive && setStatus(s))
      .catch(() => alive && setStatus({ enabled: false }));
    return () => {
      alive = false;
    };
  }, []);

  // After "Connect": ask every 2.5 s until the customer pressed Start in Telegram
  useEffect(() => {
    if (!waiting) return;
    let stopped = false;
    let timer;
    const check = async () => {
      try {
        const s = await notificationApi.telegram();
        if (stopped) return;
        setStatus(s);
        if (s.connected) {
          setWaiting(false);
          return;
        }
      } catch {
        // try again
      }
      if (Date.now() > waitUntil.current) {
        if (!stopped) setWaiting(false);
        return;
      }
      if (!stopped) timer = setTimeout(check, 2500);
    };
    timer = setTimeout(check, 2500);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [waiting]);

  const connect = async () => {
    setBusy(true);
    setError("");
    // Open the window first (browsers block pop-ups opened after a request), then send it to Telegram
    const win = window.open("", "_blank");
    try {
      const { url } = await notificationApi.telegramLink();
      if (win) win.location.href = url;
      else window.location.href = url;
      waitUntil.current = Date.now() + CONNECT_WAIT_MS;
      setWaiting(true);
    } catch (err) {
      win?.close();
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const disconnect = async () => {
    setBusy(true);
    setError("");
    try {
      setStatus(await notificationApi.telegramUnlink());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (status && !status.enabled) return null; // the shop has no bot yet

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-2xl border border-gray-100 bg-white">
      <span className="p-3 rounded-2xl bg-sky-50 text-sky-500 shrink-0 self-start sm:self-center">
        <Send size={20} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm text-gray-900">Telegram</p>
        {status === null ? (
          <p className="text-xs text-gray-400">Loading…</p>
        ) : status.connected ? (
          <p className="text-xs text-green-700 font-medium flex items-center gap-1">
            <CheckCircle2 size={13} /> Connected{status.username ? ` as @${status.username}` : ""}. Order updates come to Telegram too.
          </p>
        ) : waiting ? (
          <p className="text-xs text-gray-600 font-medium flex items-center gap-1.5">
            <Loader2 size={13} className="animate-spin text-sky-500" /> In Telegram, press <b>Start</b>. This page updates by itself.
          </p>
        ) : (
          <p className="text-xs text-gray-500">Get payment, shipping and delivery updates in Telegram. One tap on Start.</p>
        )}
        {error && <p className="text-xs font-bold text-red-500 mt-1">{error}</p>}
      </div>
      {status &&
        (status.connected ? (
          <button
            onClick={disconnect}
            disabled={busy}
            className="text-[11px] font-black uppercase tracking-widest text-gray-400 hover:text-red-500 disabled:opacity-50 shrink-0"
          >
            Disconnect
          </button>
        ) : (
          <button
            onClick={connect}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 hover:bg-sky-600 disabled:opacity-60 px-4 py-2.5 text-[11px] font-black uppercase tracking-widest text-white shrink-0"
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <ExternalLink size={14} />}
            {waiting ? "Open again" : "Connect Telegram"}
          </button>
        ))}
    </div>
  );
};

const NotificationsTab = () => {
  const navigate = useNavigate();
  const email = useSelector((s) => s.auth.user?.email);
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null); // null = first page loading
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    notificationApi
      .list(page)
      .then((res) => {
        if (!alive) return;
        setItems((list) => (page === 1 ? res.data : [...list, ...res.data]));
        setMeta(res.meta);
        setUnread(res.meta.unread);
      })
      .catch((err) => alive && setError(getErrorMessage(err)))
      .finally(() => alive && setLoadingMore(false));
    return () => {
      alive = false;
    };
  }, [page]);

  const unread = items.filter((n) => !n.read_at).length;

  const open = (n) => {
    if (!n.read_at) {
      setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read_at: new Date().toISOString() } : x)));
      setUnread(Math.max(0, (meta?.unread ?? 1) - 1));
      setMeta((m) => (m ? { ...m, unread: Math.max(0, m.unread - 1) } : m));
      notificationApi.markRead(n.id).catch(() => {});
    }
    if (n.url) navigate(n.url);
  };

  const readAll = () => {
    setItems((list) => list.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })));
    setMeta((m) => (m ? { ...m, unread: 0 } : m));
    setUnread(0);
    notificationApi.markAllRead().catch(() => {});
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <h3 className="text-xl font-black uppercase italic mb-8">Notifications</h3>

      {/* Where updates go */}
      <div className="space-y-3 mb-10">
        <div className="flex items-center gap-4 p-5 rounded-2xl border border-gray-100 bg-white">
          <span className="p-3 rounded-2xl bg-orange-50 text-orange-600 shrink-0">
            <Mail size={20} />
          </span>
          <div className="min-w-0">
            <p className="font-bold text-sm text-gray-900">Email</p>
            <p className="text-xs text-gray-500 truncate">
              Every order update goes to <b className="text-gray-700">{email}</b>.
            </p>
          </div>
        </div>
        <TelegramCard />
      </div>

      {/* Feed */}
      <div className="border-t border-gray-100 pt-8">
        <div className="flex items-center justify-between mb-5">
          <h4 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
            <Bell size={14} className="text-orange-600" /> Recent Activity
            {unread > 0 && (
              <span className="bg-orange-600 text-white text-[9px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center font-black">
                {unread}
              </span>
            )}
          </h4>
          {unread > 0 && (
            <button
              onClick={readAll}
              className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-orange-600 hover:text-orange-700 transition-colors"
            >
              <CheckCheck size={13} /> Mark all read
            </button>
          )}
        </div>

        {meta === null && !error ? (
          <div className="space-y-2" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 rounded-2xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : error && items.length === 0 ? (
          <p className="text-sm text-red-500 font-bold py-10 text-center">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-gray-400 font-medium py-10 text-center">
            No notifications yet. Updates about your orders will show up here.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((n) => {
              const { icon: Icon, cls } = NOTIFICATION_EVENTS[n.event] ?? DEFAULT_EVENT;
              return (
                <button
                  key={n.id}
                  onClick={() => open(n)}
                  className={`w-full flex items-start gap-4 p-5 rounded-2xl border text-left transition-all ${
                    n.read_at ? "border-gray-50 bg-white hover:border-gray-200" : "border-orange-100 bg-orange-50/40 hover:border-orange-200"
                  }`}
                >
                  <div className={`p-2.5 rounded-xl shrink-0 ${cls}`}>
                    <Icon size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-gray-900">{n.title}</p>
                      {!n.read_at && <span className="w-1.5 h-1.5 rounded-full bg-orange-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">{timeAgo(n.created_at)}</p>
                  </div>
                </button>
              );
            })}

            {meta && meta.current_page < meta.last_page && (
              <button
                onClick={() => {
                  setLoadingMore(true);
                  setPage((p) => p + 1);
                }}
                disabled={loadingMore}
                className="w-full py-3 text-[11px] font-black uppercase tracking-widest text-gray-500 hover:text-orange-600 disabled:opacity-50"
              >
                {loadingMore ? "Loading…" : "Show older"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsTab;
