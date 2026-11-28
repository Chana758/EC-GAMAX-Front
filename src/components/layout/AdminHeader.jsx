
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
} from 'lucide-react';
import authApi from '../../api/authApi'; 
import { logout } from '../../features/auth/authSlice';
import useSidebarCollapse from '../../hooks/useSidebarCollapse';
import useDropdown from '../../hooks/usedropdown';
import useOrderSummary from '../../hooks/useOrderSummary';
import usePermission from '../../hooks/usePermission';
import Avatar from '../common/Avatar';
import AdminSearch from './AdminSearch';
import { ORDER_VIEWS, viewLink } from '../admin/orderHelpers';
import { PERMISSION as P } from '../../../utils/adminConstants';

// ====== DATA ======

// Bell text per order shortcut ("3 orders to call")
const NOTIFICATION_TEXT = {
  to_call: (n) => `${n} COD ${n === 1 ? 'order' : 'orders'} to confirm by phone`,
  payment_to_check: (n) => `${n} KHQR ${n === 1 ? 'payment' : 'payments'} to check in the bank app`,
  to_refund: (n) => `${n} ${n === 1 ? 'order needs' : 'orders need'} a refund`,
  to_ship: (n) => `${n} ${n === 1 ? 'order' : 'orders'} to pack and ship`,
};

// ====== SHARED STYLES ======

const iconBtn =
  'relative grid h-11 w-11 place-items-center rounded-2xl border outline-none transition-all focus-visible:ring-2 focus-visible:ring-[#E55300]/40';

const iconBtnIdle =
  'border-slate-200 bg-slate-50/80 text-slate-600 hover:border-[#E55300] hover:bg-orange-50/60 hover:text-[#E55300]';

const menuItem =
  'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:bg-orange-50 hover:text-[#E55300]';

// ====== COMPONENT ======

export default function AdminHeader() {
  // 1. Get shared state and functions
  const { collapsed, toggle } = useSidebarCollapse();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth?.user);

  // 2. Prepare user information
  const getText = (value) =>
    typeof value === 'string' ? value : value?.name ?? '';

  const name = getText(user?.name) || 'Admin';
  const email = getText(user?.email) || 'admin@gammax.com';
  const role =
    getText(user?.role) ||
    getText(user?.roles?.[0]) ||
    'Administrator';

  const initial = name.charAt(0).toUpperCase();

  // 3. Manage dropdowns
  // Destructured: the hook's object holds a ref, and refs must not be read while rendering
  const { open: notificationsOpen, setOpen: setNotificationsOpen, ref: notificationsRef } = useDropdown();
  const { open: profileOpen, setOpen: setProfileOpen, ref: profileRef } = useDropdown();

  // 4. Notifications = orders that need someone (refreshed every minute)
  const { hasPermission } = usePermission();
  const summary = useOrderSummary();
  const notifications = hasPermission(P.ORDER)
    ? ORDER_VIEWS.filter((view) => summary?.[view.key] > 0).map((view) => ({
        ...view,
        text: NOTIFICATION_TEXT[view.key](summary[view.key]),
        urgent: view.key !== 'to_ship',
      }))
    : [];
  const unreadCount = hasPermission(P.ORDER) ? summary?.needs_action ?? 0 : 0;

  // 5. Open one dropdown and close the other
  const toggleNotifications = () => {
    setNotificationsOpen((isOpen) => !isOpen);
    setProfileOpen(false);
  };

  const toggleProfile = () => {
    setProfileOpen((isOpen) => !isOpen);
    setNotificationsOpen(false);
  };

  // 6. Log out
   const handleLogout = async () => {
      try {
        await authApi.logout();      
      } catch (error) {
        console.error('Logout API failed:', error);  
      } finally {
        dispatch(logout());          // clear user/token from Redux
        setProfileOpen(false);
        navigate('/login', { replace: true });
      }
    };

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-5 shadow-2xs backdrop-blur-md lg:px-8">

      {/* LEFT: Sidebar toggle and search.
          The page title lives in each page (h1), not here, so it is never shown twice. */}
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={`${collapsed ? 'Expand' : 'Collapse'} sidebar  (Ctrl + B)`}
          className={`grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border outline-none transition-all focus-visible:ring-2 focus-visible:ring-[#E55300]/40 active:scale-95 ${
            collapsed
              ? 'border-[#E55300]/40 bg-orange-50 text-[#E55300]'
              : 'border-slate-200 bg-white text-slate-600 shadow-xs hover:border-[#E55300] hover:bg-orange-50/60 hover:text-[#E55300]'
          }`}
        >
          <Menu size={18} strokeWidth={2} />
        </button>

        {/* SEARCH (orders + products, ⌘K) */}
        <AdminSearch />
      </div>

      {/* RIGHT: store, notifications, profile */}
      <div className="flex shrink-0 items-center gap-3 lg:gap-4">

        {/* STORE LINK */}
        <Link
          to="/"
          title="View store"
          aria-label="View store"
          className={`${iconBtn} ${iconBtnIdle} hidden sm:grid`}
        >
          <Store size={19} />
        </Link>

        {/* NOTIFICATIONS */}
        <div ref={notificationsRef} className="relative">
          <button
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
            <div className="absolute right-0 mt-3 w-84 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">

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

              {notifications.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-5 py-8 text-center">
                  <CheckCircle2 size={28} className="text-emerald-500" />
                  <p className="text-sm font-semibold text-slate-700">All caught up</p>
                  <p className="text-xs text-slate-400">No orders are waiting for you.</p>
                </div>
              ) : (
                <ul className="max-h-80 overflow-y-auto p-2">
                  {notifications.map((notification) => (
                    <NotificationItem
                      key={notification.key}
                      notification={notification}
                      onOpen={() => setNotificationsOpen(false)}
                    />
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <span className="hidden h-7 w-px bg-slate-200 sm:block" />

        {/* PROFILE */}
        <div ref={profileRef} className="relative">
          <button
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

              {/* User information */}
              <div className="flex items-center gap-3.5 bg-[#0B1020] p-4 text-white">
                <Avatar
                  src={user?.avatar}
                  initial={initial}
                  size="h-12 w-12"
                  textSize="text-base"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{name}</p>
                  <p className="truncate text-xs text-slate-400">
                    {email}
                  </p>
                </div>
              </div>

              {/* Account settings */}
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

              {/* Logout */}
              <div className="border-t border-slate-100 p-2">
                <button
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

// ====== SMALL COMPONENT ======

function NotificationItem({ notification, onOpen }) {
  const { icon: Icon, text, hint, tone, urgent } = notification;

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
          <p className="text-sm font-semibold text-slate-800">{text}</p>
          <p className="text-xs text-slate-400">{hint}</p>
        </div>

        {urgent ? (
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E55300]" />
        ) : (
          <ChevronRight size={16} className="shrink-0 text-slate-300" />
        )}
      </Link>
    </li>
  );
}
