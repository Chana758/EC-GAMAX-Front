import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bell,
  ChevronDown,
  Settings,
  Store,
  LogOut,
  Menu,
  CheckCircle2,
  ChevronRight,
  CheckCheck,
  Loader2,
} from 'lucide-react';

import authApi from '../../api/authApi';
import notificationApi from '../../api/notificationApi';

import { logout } from '../../features/auth/authSlice';
import useSidebarCollapse from '../../hooks/useSidebarCollapse';
import useDropdown from '../../hooks/usedropdown';
import useOrderSummary from '../../hooks/useOrderSummary';
import usePermission from '../../hooks/usePermission';

import Avatar from '../common/Avatar';
import AdminSearch from './AdminSearch';
import { ORDER_VIEWS, viewLink } from '../admin/orderHelpers';
import { PERMISSION as P } from '../../../utils/adminConstants';

const POLL_INTERVAL = 60000;

// A notification url may be a full URL (http://host/admin/orders/..) in older
// records. navigate() needs an in-app path, so keep only pathname + query + hash.
const toAppPath = (url) => {
  try {
    const { pathname, search, hash } = new URL(url, window.location.origin);
    return `${pathname}${search}${hash}`;
  } catch {
    return url;
  }
};

// Old notifications stored /admin/orders/<id>, but the admin order page opens
// by order NUMBER (route orders/:number). Rebuild the link from the order
// number when we can find it: a stored field first, then the message text
// ("Order GMX-261206-MELZ has been placed.").
const ORDER_NUMBER_IN_TEXT = /order\s+([A-Z0-9]+(?:-[A-Z0-9]+)+)/i;

const notificationPath = (notification) => {
  const path = toAppPath(notification.url);

  if (!/^\/admin\/orders\/\d+$/.test(path)) {
    return path;
  }

  const number =
    notification.order_number ??
    notification.data?.order_number ??
    notification.message?.match(ORDER_NUMBER_IN_TEXT)?.[1];

  return number ? `/admin/orders/${encodeURIComponent(number)}` : path;
};

// ===== ORDER ACTION TEXT =====

const NOTIFICATION_TEXT = {
  to_call: (n) =>
    `${n} COD ${n === 1 ? 'order' : 'orders'} to confirm by phone`,

  payment_to_check: (n) =>
    `${n} KHQR ${n === 1 ? 'payment' : 'payments'} to check in the bank app`,

  to_refund: (n) =>
    `${n} ${n === 1 ? 'order needs' : 'orders need'} a refund`,

  to_ship: (n) =>
    `${n} ${n === 1 ? 'order' : 'orders'} to pack and ship`,
};

// ===== STYLES =====

const iconBtn =
  'relative grid h-11 w-11 place-items-center rounded-2xl border outline-none transition-all focus-visible:ring-2 focus-visible:ring-[#E55300]/40';

const iconBtnIdle =
  'border-slate-200 bg-slate-50/80 text-slate-600 hover:border-[#E55300] hover:bg-orange-50/60 hover:text-[#E55300]';

const menuItem =
  'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-orange-50 hover:text-[#E55300]';

// ===== COMPONENT =====

export default function AdminHeader() {
  const { collapsed, toggle } = useSidebarCollapse();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth?.user);

  const getText = (value) =>
    typeof value === 'string' ? value : value?.name ?? '';

  const name = getText(user?.name) || 'Admin';
  const email = getText(user?.email) || 'admin@gammax.com';

  const role =
    getText(user?.role) ||
    getText(user?.roles?.[0]) ||
    'Administrator';

  const initial = name.charAt(0).toUpperCase();

  // ===== DROPDOWNS =====

  const {
    open: notificationsOpen,
    setOpen: setNotificationsOpen,
    ref: notificationsRef,
  } = useDropdown();

  const {
    open: profileOpen,
    setOpen: setProfileOpen,
    ref: profileRef,
  } = useDropdown();

  // ===== PERMISSIONS =====

  const { hasPermission } = usePermission();

  const canViewOrders = hasPermission(P.ORDER);

  // Keep Order Action Center separate from Database Notifications.
  const summary = useOrderSummary();

  const orderActions = canViewOrders
    ? ORDER_VIEWS
        .filter((view) => Number(summary?.[view.key] ?? 0) > 0)
        .map((view) => ({
          ...view,
          text: NOTIFICATION_TEXT[view.key](summary[view.key]),
          urgent: view.key !== 'to_ship',
        }))
    : [];

  // ===== DATABASE NOTIFICATIONS =====

  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  // true until the first load finishes, so the spinner shows on first open
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [notificationError, setNotificationError] = useState('');

  // setState only happens inside the .then/.catch/.finally callbacks (after the
  // request finishes), so it is safe to call this from an effect.
  const loadNotifications = useCallback(
    () =>
      notificationApi
        .list(1)
        .then((response) => {
          const data = Array.isArray(response?.data)
            ? response.data
            : [];

          setItems(data);
          setUnreadCount(Number(response?.meta?.unread ?? 0));
          setNotificationError('');
        })
        .catch((error) => {
          console.error('Failed to load admin notifications:', error);

          setNotificationError(
            error?.response?.data?.message ||
            'Unable to load notifications.'
          );
        })
        .finally(() => setLoadingNotifications(false)),
    []
  );

  // Manual refresh: show the spinner (set in the click handler, not in an effect).
  const refreshNotifications = () => {
    setLoadingNotifications(true);
    loadNotifications();
  };

  // Load when component mounts and refresh every minute.
  useEffect(() => {
    loadNotifications();

    const timer = window.setInterval(loadNotifications, POLL_INTERVAL);

    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  // Refresh quietly when the user opens the notification dropdown.
  useEffect(() => {
    if (notificationsOpen) {
      loadNotifications();
    }
  }, [notificationsOpen, loadNotifications]);

  // ===== MARK ONE AS READ =====

  const handleOpenNotification = async (notification) => {
    setNotificationsOpen(false);

    if (!notification.read_at) {
      const readAt = new Date().toISOString();

      // Optimistic UI update.
      setItems((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, read_at: readAt }
            : item
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));

      try {
        await notificationApi.markRead(notification.id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);

        // Restore accurate server state if the request fails.
        loadNotifications();
      }
    }

    if (notification.url) {
      navigate(notificationPath(notification));
    }
  };

  // ===== MARK ALL AS READ =====

  const handleMarkAllRead = async () => {
    const previousItems = items;
    const readAt = new Date().toISOString();

    setItems((current) =>
      current.map((item) => ({
        ...item,
        read_at: item.read_at ?? readAt,
      }))
    );

    setUnreadCount(0);

    try {
      await notificationApi.markAllRead();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);

      setItems(previousItems);
      loadNotifications();
    }
  };

  // ===== DROPDOWN TOGGLES =====

  const toggleNotifications = () => {
    setNotificationsOpen((isOpen) => !isOpen);
    setProfileOpen(false);
  };

  const toggleProfile = () => {
    setProfileOpen((isOpen) => !isOpen);
    setNotificationsOpen(false);
  };

  // ===== LOGOUT =====

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout API failed:', error);
    } finally {
      dispatch(logout());

      setProfileOpen(false);

      navigate('/login', { replace: true });
    }
  };

  // ===== RENDER =====

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-5 shadow-2xs backdrop-blur-md lg:px-8">

      {/* LEFT */}

      <div className="flex min-w-0 flex-1 items-center gap-4">

        <button
          type="button"
          onClick={toggle}
          aria-pressed={collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={`${collapsed ? 'Expand' : 'Collapse'} sidebar (Ctrl + B)`}
          className={`grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border outline-none transition-all focus-visible:ring-2 focus-visible:ring-[#E55300]/40 active:scale-95 ${
            collapsed
              ? 'border-[#E55300]/40 bg-orange-50 text-[#E55300]'
              : 'border-slate-200 bg-white text-slate-600 shadow-xs hover:border-[#E55300] hover:bg-orange-50/60 hover:text-[#E55300]'
          }`}
        >
          <Menu size={18} strokeWidth={2} />
        </button>

        <AdminSearch />

      </div>

      {/* RIGHT */}

      <div className="flex shrink-0 items-center gap-3 lg:gap-4">

        {/* STORE */}

        <Link
          to="/"
          title="View store"
          aria-label="View store"
          className={`${iconBtn} ${iconBtnIdle} hidden sm:grid`}
        >
          <Store size={19} />
        </Link>

        {/* ADMIN NOTIFICATION BELL */}

        <div ref={notificationsRef} className="relative">

          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={toggleNotifications}
            className={`${iconBtn} ${
              notificationsOpen
                ? 'border-[#E55300] bg-orange-50 text-[#E55300] shadow-xs'
                : iconBtnIdle
            }`}
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#E55300] px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (

            <div className="absolute right-0 mt-3 w-[360px] max-w-[calc(100vw-24px)] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">

              {/* HEADER */}

              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Notifications
                  </p>

                  <p className="mt-0.5 text-xs text-slate-400">
                    {unreadCount} unread notifications
                  </p>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="flex items-center gap-1 text-xs font-bold text-[#E55300] hover:underline"
                  >
                    <CheckCheck size={14} />
                    Mark all read
                  </button>
                )}

              </div>

              {/* DATABASE NOTIFICATION FEED */}

              <div className="border-b border-slate-100">

                <div className="flex items-center justify-between px-5 py-3">

                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Recent Activity
                  </p>

                  <button
                    type="button"
                    onClick={refreshNotifications}
                    disabled={loadingNotifications}
                    aria-label="Refresh notifications"
                    className="text-xs font-semibold text-slate-400 hover:text-[#E55300] disabled:opacity-50"
                  >
                    Refresh
                  </button>

                </div>

                {loadingNotifications && items.length === 0 ? (

                  <div className="flex justify-center py-8">
                    <Loader2
                      size={22}
                      className="animate-spin text-[#E55300]"
                    />
                  </div>

                ) : notificationError && items.length === 0 ? (

                  <div className="px-5 py-8 text-center">
                    <p className="text-xs font-semibold text-red-500">
                      {notificationError}
                    </p>
                  </div>

                ) : items.length === 0 ? (

                  <div className="flex flex-col items-center gap-2 px-5 py-8 text-center">

                    <CheckCircle2
                      size={26}
                      className="text-emerald-500"
                    />

                    <p className="text-sm font-semibold text-slate-700">
                      No notifications yet
                    </p>

                    <p className="text-xs text-slate-400">
                      New staff notifications will appear here.
                    </p>

                  </div>

                ) : (

                  <ul className="max-h-80 overflow-y-auto p-2">

                    {items.map((notification) => (

                      <li key={notification.id}>

                        <button
                          type="button"
                          onClick={() =>
                            handleOpenNotification(notification)
                          }
                          className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-slate-50 ${
                            notification.read_at
                              ? 'bg-white'
                              : 'bg-orange-50/60'
                          }`}
                        >

                          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-50 text-[#E55300]">
                            <Bell size={16} />
                          </span>

                          <span className="min-w-0 flex-1">

                            <span className="flex items-center gap-2">

                              <span className="text-sm font-bold text-slate-800">
                                {notification.title}
                              </span>

                              {!notification.read_at && (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-[#E55300]" />
                              )}

                            </span>

                            <span className="mt-1 block text-xs leading-relaxed text-slate-500">
                              {notification.message}
                            </span>

                            <span className="mt-2 block text-[10px] font-semibold text-slate-400">
                              {notification.created_at
                                ? new Date(notification.created_at).toLocaleString()
                                : ''}
                            </span>

                          </span>

                          <ChevronRight
                            size={16}
                            className="mt-2 shrink-0 text-slate-300"
                          />

                        </button>

                      </li>

                    ))}

                  </ul>

                )}

              </div>

              {/* ORDER ACTION CENTER */}

              <div>

                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-4">

                  <p className="text-sm font-bold text-slate-800">
                    Needs your attention
                  </p>

                  <Link
                    to="/admin/orders"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs font-bold text-[#E55300] hover:underline"
                  >
                    All orders
                  </Link>

                </div>

                {!canViewOrders ? (

                  <p className="px-5 py-6 text-center text-xs text-slate-400">
                    You do not have permission to view order actions.
                  </p>

                ) : orderActions.length === 0 ? (

                  <div className="flex flex-col items-center gap-2 px-5 py-6 text-center">

                    <CheckCircle2
                      size={25}
                      className="text-emerald-500"
                    />

                    <p className="text-sm font-semibold text-slate-700">
                      All caught up
                    </p>

                    <p className="text-xs text-slate-400">
                      No orders are waiting for you.
                    </p>

                  </div>

                ) : (

                  <ul className="max-h-64 overflow-y-auto p-2">

                    {orderActions.map((notification) => (

                      <NotificationItem
                        key={notification.key}
                        notification={notification}
                        onOpen={() => setNotificationsOpen(false)}
                      />

                    ))}

                  </ul>

                )}

              </div>

            </div>

          )}

        </div>

        <span className="hidden h-7 w-px bg-slate-200 sm:block" />

        {/* PROFILE */}

        <div ref={profileRef} className="relative">

          <button
            type="button"
            aria-expanded={profileOpen}
            onClick={toggleProfile}
            className={`flex items-center gap-3 rounded-2xl border p-1.5 pl-2 pr-3.5 outline-none transition-all ${
              profileOpen
                ? 'border-[#E55300] bg-orange-50/50 shadow-xs'
                : 'border-slate-200 bg-slate-50/80 hover:border-slate-300 hover:bg-slate-100'
            }`}
          >

            <Avatar
              src={user?.avatar}
              initial={initial}
              size="h-9 w-9"
            />

            <span className="hidden text-left leading-tight lg:block">

              <span className="block text-sm font-bold text-slate-800">
                {name}
              </span>

              <span className="block text-xs font-medium capitalize text-slate-400">
                {role}
              </span>

            </span>

            <ChevronDown
              size={15}
              className={`hidden text-slate-400 transition-transform duration-200 lg:block ${
                profileOpen
                  ? 'rotate-180 text-[#E55300]'
                  : ''
              }`}
            />

          </button>

          {profileOpen && (

            <div className="absolute right-0 mt-3 w-72 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">

              {/* USER INFORMATION */}

              <div className="flex items-center gap-3.5 bg-[#0B1020] p-4 text-white">

                <Avatar
                  src={user?.avatar}
                  initial={initial}
                  size="h-12 w-12"
                  textSize="text-base"
                />

                <div className="min-w-0">

                  <p className="truncate text-sm font-bold">
                    {name}
                  </p>

                  <p className="truncate text-xs text-slate-400">
                    {email}
                  </p>

                </div>

              </div>

              {/* SETTINGS */}

              <div className="space-y-1 p-2">

                <Link
                  to="/settings"
                  onClick={() => setProfileOpen(false)}
                  className={menuItem}
                >
                  <Settings size={18} />
                  Account Settings
                </Link>

              </div>

              {/* LOGOUT */}

              <div className="border-t border-slate-100 p-2">

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>

              </div>

            </div>

          )}

        </div>

      </div>

    </header>
  );
}

// ===== ORDER ACTION ITEM =====

function NotificationItem({ notification, onOpen }) {
  const {
    icon: Icon,
    text,
    hint,
    tone,
    urgent,
  } = notification;

  return (
    <li>

      <Link
        to={viewLink(notification)}
        onClick={onOpen}
        className="flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-slate-50"
      >

        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}>
          <Icon size={18} />
        </span>

        <div className="min-w-0 flex-1">

          <p className="text-sm font-semibold text-slate-800">
            {text}
          </p>

          <p className="text-xs text-slate-400">
            {hint}
          </p>

        </div>

        {urgent ? (

          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E55300]" />

        ) : (

          <ChevronRight
            size={16}
            className="shrink-0 text-slate-300"
          />

        )}

      </Link>

    </li>
  );
}