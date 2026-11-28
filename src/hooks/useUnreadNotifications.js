import { useEffect, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import notificationApi from "../api/notificationApi";

// The number on the bell, shared by every component that shows it. Asked once a minute
// while the tab is visible (and right away when the customer comes back to the tab).
let unread = 0;
const listeners = new Set();
const set = (n) => {
  unread = Math.max(0, Number(n) || 0);
  listeners.forEach((l) => l());
};

export const refreshUnread = () =>
  notificationApi
    .unreadCount()
    .then(set)
    .catch(() => {});
export const setUnread = set;

let timer = null;
let users = 0;
const onVisible = () => document.visibilityState === "visible" && refreshUnread();
const start = () => {
  users += 1;
  if (users > 1) return;
  refreshUnread();
  timer = setInterval(() => document.visibilityState === "visible" && refreshUnread(), 60000);
  document.addEventListener("visibilitychange", onVisible);
};
const stop = () => {
  users -= 1;
  if (users > 0) return;
  clearInterval(timer);
  document.removeEventListener("visibilitychange", onVisible);
};

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const useUnreadNotifications = () => {
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);
  const count = useSyncExternalStore(subscribe, () => unread);

  useEffect(() => {
    if (!isAuthenticated) return;
    start();
    return stop;
  }, [isAuthenticated]);

  return isAuthenticated ? count : 0;
};

export default useUnreadNotifications;
