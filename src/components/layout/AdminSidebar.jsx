import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard, Package, Layers, ShoppingBag, Users, Ticket,
  Star, Image, BarChart3, History, Settings, Gamepad2,
  PackagePlus, ImagePlus, FolderPlus, Zap, MessageCircleQuestion, Inbox, Tag, BellRing,
} from 'lucide-react';
import usePermission from '../../hooks/usePermission';
import useOrderSummary from '../../hooks/useOrderSummary';
import useSidebarCollapse from '../../hooks/useSidebarCollapse';
import { PERMISSION as P } from '../../../utils/adminConstants';

// ============
// 1. MENU DATA
// ============
const GROUPS = [
  {
    key: 'overview',
    // Every admin/staff account can open the dashboard (the API only checks the role)
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    key: 'catalog',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package, perm: P.PRODUCT },
      { to: '/admin/categories', label: 'Categories', icon: Layers, perm: P.CATEGORY },
      { to: '/admin/brands', label: 'Brands', icon: Tag, perm: P.BRAND },
      { to: '/admin/stock-alerts', label: 'Waiting list', icon: BellRing, perm: P.STOCK_ALERT },
    ],
  },
  {
    key: 'sales',
    items: [
      // badgeKey: number from GET /admin/orders/summary (orders waiting for staff)
      { to: '/admin/orders', label: 'Orders', icon: ShoppingBag, perm: P.ORDER, badgeKey: 'needs_action' },
      { to: '/admin/coupons', label: 'Coupons', icon: Ticket, perm: P.COUPON },
      { to: '/admin/reviews', label: 'Reviews', icon: Star, perm: P.REVIEW },
      { to: '/admin/questions', label: 'Questions', icon: MessageCircleQuestion, perm: P.QUESTION },
      { to: '/admin/messages', label: 'Messages', icon: Inbox, perm: P.MESSAGE },
      { to: '/admin/reports', label: 'Sales report', icon: BarChart3, perm: P.REPORT },
    ],
  },
  {
    key: 'content',
    items: [{ to: '/admin/banners', label: 'Banners', icon: Image, perm: P.BANNER }],
  },
  {
    key: 'system',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users, perm: P.USER },
      { to: '/admin/activity', label: 'Activity log', icon: History, perm: P.ACTIVITY },
      { to: '/admin/settings', label: 'Settings', icon: Settings, perm: P.SETTING },
    ],
  },
];

// Shortcuts to create things. Each one needs the "create" permission (staff cannot create coupons).
const QUICK_ACTIONS = [
  { to: '/admin/products/new', label: 'Add product', icon: PackagePlus, perm: P.PRODUCT_CREATE, tone: 'from-[#FF9A5C] to-[#E55300]' },
  { to: '/admin/coupons/new', label: 'New coupon', icon: Ticket, perm: P.COUPON_CREATE, tone: 'from-violet-400 to-violet-600' },
  { to: '/admin/banners/new', label: 'Add banner', icon: ImagePlus, perm: P.BANNER_CREATE, tone: 'from-sky-400 to-sky-600' },
  { to: '/admin/categories/new', label: 'Add category', icon: FolderPlus, perm: P.CATEGORY_CREATE, tone: 'from-emerald-400 to-emerald-600' },
];

// ===================================
// 2. CUSTOM HOOK: CHECK SCREEN HEIGHT
// ==================================
const useShortScreen = (max = 820) => {
  const query = `(max-height:${max}px)`;
  const subscribe = useCallback((onChange) => {
    const mq = window.matchMedia(query);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false, // no window (server render)
  );
};

// ========================
// 3. SMALL COMPONENTS
// ========================
const LogoMark = () => (
  <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-gradient-to-br from-[#FF9A5C] via-[#F26A1B] to-[#C24100] shadow-lg shadow-[#E55300]/40 ring-1 ring-white/25">
    <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
    <span className="absolute -bottom-3 -right-3 h-8 w-8 rounded-full bg-white/20 blur-md" />
    <Gamepad2 size={24} strokeWidth={2.2} className="relative text-white drop-shadow" />
  </span>
);

/* - Wordmark - */
const Wordmark = () => (
  <div className="min-w-0 leading-none">
    <p className="text-[25px] font-black italic leading-none tracking-tighter text-white">
      GAM<span className="bg-gradient-to-r from-[#FF8A4C] to-[#E55300] bg-clip-text text-transparent">MAX</span>
    </p>
    <div className="mt-1.5 flex items-center gap-1.5">
      <span className="h-[2px] w-4 rounded-full bg-[#E55300]" />
      <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-slate-400">Admin</span>
    </div>
  </div>
);

/* - Quick actions card (full) - */
const QuickActionsCard = ({ actions }) => (
  <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-3.5">
    <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#E55300]/25 blur-2xl" />
    <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-violet-500/20 blur-2xl" />

    <div className="relative mb-3 flex items-center gap-2 px-0.5">
      <Zap size={14} className="text-[#FF8A4C]" />
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Quick actions</p>
    </div>

    <div className="relative grid grid-cols-2 gap-2">
      {actions.map(({ to, label, icon: Icon, tone }) => (
        <Link
          key={label}
          to={to}
          className="group flex flex-col items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-2.5 outline-none transition-all duration-150 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-[#E55300]"
        >
          <span className={`grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br ${tone} text-white shadow-md shadow-black/30`}>
            <Icon size={16} strokeWidth={2.2} />
          </span>
          <span className="text-xs font-bold text-slate-300 transition-colors group-hover:text-white">{label}</span>
        </Link>
      ))}
    </div>
  </div>
);

/* - Add product (compact, for short screens) - */
const AddProductCompact = () => (
  <Link
    to="/admin/products/new"
    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F26A1B] to-[#E55300] px-3 py-3 text-sm font-bold text-white shadow-lg shadow-[#E55300]/30 outline-none transition-all hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white/60"
  >
    <PackagePlus size={17} /> Add product
  </Link>
);

// =============================
// 4. MAIN SIDEBAR COMPONENT
// =============================
const AdminSidebar = () => {
  const { collapsed, toggle } = useSidebarCollapse();
  const { hasPermission } = usePermission();
  const shortScreen = useShortScreen(820);
  const summary = useOrderSummary();

  // Ctrl / ⌘ + B toggles the sidebar
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        toggle();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [toggle]);

  const groups = GROUPS
    .map((g) => ({ ...g, items: g.items.filter((i) => hasPermission(i.perm)) }))
    .filter((g) => g.items.length > 0);

  const actions = QUICK_ACTIONS.filter((a) => hasPermission(a.perm));
  const canAdd = hasPermission(P.PRODUCT_CREATE);

  return (
    <aside
      className={`sticky top-0 z-30 flex h-screen shrink-0 flex-col overflow-hidden border-r border-white/5 bg-[#0B1020] text-slate-400 transition-[width] duration-300 ease-in-out ${
        collapsed ? 'w-[84px]' : 'w-[268px]'
      }`}
    >
      {/* soft orange glow in the background */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#E55300]/10 blur-3xl" />

      {/* Brand (h-20 matches the header height so the lines align) */}
      <Link
        to="/admin"
        aria-label="GAMMAX admin"
        className={`relative flex h-20 shrink-0 items-center border-b border-white/5 outline-none ${
          collapsed ? 'justify-center' : 'gap-3 px-6'
        }`}
      >
        <LogoMark />
        {!collapsed && <Wordmark />}
      </Link>

      {/* Menu */}
      <nav className={`relative flex-1 overflow-y-auto pb-4 pt-4 [scrollbar-width:none] ${collapsed ? 'px-3' : 'px-4'}`}>
        {groups.map((g, gi) => (
          <div
            key={g.key}
            className={gi > 0 ? `mt-3 border-t border-white/5 pt-3 ${collapsed ? 'mx-2' : ''}` : ''}
          >
            <div className="space-y-1.5">
              {g.items.map(({ to, label, icon: Icon, end, badgeKey }) => {
                const count = badgeKey ? summary?.[badgeKey] ?? 0 : 0;
                const badge = count > 99 ? '99+' : count;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    title={collapsed ? label : undefined}
                    className={({ isActive }) =>
                      `group relative flex items-center rounded-xl text-sm font-semibold outline-none transition-all duration-150 focus-visible:ring-2 focus-visible:ring-[#E55300] ${
                        collapsed ? 'mx-auto h-12 w-12 justify-center' : 'gap-3.5 px-4 py-3'
                      } ${
                        isActive
                          ? 'bg-gradient-to-r from-[#F26A1B] to-[#E55300] text-white shadow-lg shadow-[#E55300]/30'
                          : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          size={collapsed ? 22 : 20}
                          strokeWidth={1.9}
                          className={`shrink-0 transition-colors ${
                            isActive ? 'text-white' : 'text-slate-400 group-hover:text-[#FF8A4C]'
                          }`}
                        />
                        {!collapsed && <span className="flex-1 truncate">{label}</span>}
                        {count > 0 && !collapsed && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-bold text-white ${
                              isActive ? 'bg-white/25' : 'bg-[#E55300]'
                            }`}
                          >
                            {badge}
                          </span>
                        )}
                        {count > 0 && collapsed && (
                          <span
                            className={`absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full ring-2 ${
                              isActive ? 'bg-white ring-[#E55300]' : 'bg-[#E55300] ring-[#0B1020]'
                            }`}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      {(collapsed || shortScreen ? canAdd : actions.length > 0) && (
        <div className={`relative shrink-0 border-t border-white/5 ${collapsed ? 'p-3' : 'p-4'}`}>
          {collapsed ? (
            <Link
              to="/admin/products/new"
              title="Add product"
              aria-label="Add product"
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#E55300]/15 text-[#FF8A4C] outline-none transition-colors hover:bg-[#E55300] hover:text-white focus-visible:ring-2 focus-visible:ring-[#E55300]"
            >
              <PackagePlus size={22} />
            </Link>
          ) : shortScreen ? (
            <AddProductCompact />
          ) : (
            <QuickActionsCard actions={actions} />
          )}
        </div>
      )}
    </aside>
  );
};

export default AdminSidebar;