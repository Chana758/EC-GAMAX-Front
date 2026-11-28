import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search, ChevronRight, X, ArrowRight, CalendarDays, Download, Loader2,
  Wallet, ShoppingBag, Receipt, HandCoins, FileText, PackageCheck, Package, Truck, CircleCheck,
  ChevronDown, ArrowUpDown, CreditCard, Store,
} from 'lucide-react';
import orderAdminApi from '../../api/orderAdminApi';
import useOrderSummary, { refreshOrderSummary } from '../../hooks/useOrderSummary';
import StatCard from '../../components/dashboard/StatCard';
import { StageBadge, PaymentLine, CustomerAvatar } from '../../components/admin/OrderBits';
import { ORDER_VIEWS, needsAction, formatShort, orderStage, STAGES } from '../../components/admin/orderHelpers';
import { Pagination, EmptyRow, Modal, btnPrimary, btnGhost } from '../../components/admin/AdminUI';
import { apiError } from '../../components/admin/adminHelpers';
import useFlash from '../../hooks/useFlash';
import useDebounced from '../../hooks/useDebounced';
import { ADMIN_ORDER_STATUS, ADMIN_PAYMENT_STATUS, PAYMENT_METHOD_LABEL, CHANNEL_LABEL } from '../../../utils/adminConstants';
import { formatCurrency } from '../../../utils/formatCurrency';

// ====== CONSTANTS ======
// Status tabs, in the order an order moves
const TABS = ['pending', 'pending_confirmation', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

// Every filter lives in the URL, so the bell, the header search and the back button
// all land on the same list (e.g. /admin/orders?status=pending_confirmation).
const FILTERS = ['status', 'payment_status', 'channel', 'payment_method', 'needs_refund', 'from', 'to', 'search'];

// YYYY-MM-DD in local time
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const DATE_PRESETS = {
  today: { label: 'Today', range: () => [ymd(new Date()), ymd(new Date())] },
  yesterday: { label: 'Yesterday', range: () => [ymd(daysAgo(1)), ymd(daysAgo(1))] },
  week: { label: 'Last 7 days', range: () => [ymd(daysAgo(6)), ymd(new Date())] },
  month: { label: 'Last 30 days', range: () => [ymd(daysAgo(29)), ymd(new Date())] },
};
const presetOf = (from, to) => {
  if (!from && !to) return '';
  const hit = Object.entries(DATE_PRESETS).find(([, p]) => { const [f, t] = p.range(); return f === from && t === to; });
  return hit ? hit[0] : 'custom';
};

// Small chart only once there are a few days with data (one spike looks broken)
const trend = (daily = []) => (daily.filter((v) => v > 0).length >= 3 ? daily : []);

// % change, or null when there is nothing to compare with
const pct = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 1000) / 10 : null);
const shortDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const SORTS = { newest: 'Newest first', oldest: 'Oldest first', total_desc: 'Highest total', total_asc: 'Lowest total' };

// Change many orders at once (only the ones whose status allows it)
const BULK = [
  { to: 'confirmed', label: 'Confirm', becomes: 'To pack', hint: 'COD orders you have called', icon: CircleCheck, ok: (o) => o.status === 'pending_confirmation' },
  { to: 'processing', label: 'Start packing', becomes: 'Packing', icon: Package, ok: (o) => o.next_statuses.includes('processing') },
  { to: 'shipped', label: 'Mark shipped', becomes: 'Shipped', icon: Truck, ok: (o) => o.next_statuses.includes('shipped') },
  { to: 'delivered', label: 'Mark delivered', becomes: 'Delivered', hint: 'COD cash is recorded as collected', icon: PackageCheck, ok: (o) => o.next_statuses.includes('delivered') },
];

const bulkBtn = 'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white/90 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent';
const card = 'rounded-2xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]';
const chipBtn = 'inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)]';

export default function OrderListAdmin() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const summary = useOrderSummary();
  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loadedQuery, setLoadedQuery] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [reload, setReload] = useState(0);
  const [selection, setSelection] = useState({ key: null, numbers: [] });
  const [bulk, setBulk] = useState(null);       // { action, orders }
  const [bulkBusy, setBulkBusy] = useState(false);
  const [flashNode, flash] = useFlash();
  const tableRef = useRef(null);

  const get = (key) => params.get(key) ?? '';
  const page = Number(params.get('page')) || 1;

  // Change some filters (empty value = remove) and go back to page 1
  const setFilters = (changes, options) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      next.delete('page');
      return next;
    }, options);
  };

  const setPage = (n) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    if (n > 1) next.set('page', String(n)); else next.delete('page');
    return next;
  });

  // Search box: typed text is local, the URL gets it after a short pause
  const urlSearch = get('search');
  const [searchText, setSearchText] = useState(urlSearch);
  const debounced = useDebounced(searchText.trim(), 350);
  // Changed from outside (header search, back button): show it in the box
  const [seenSearch, setSeenSearch] = useState(urlSearch);
  if (urlSearch !== seenSearch) {
    setSeenSearch(urlSearch);
    if (urlSearch !== debounced) setSearchText(urlSearch);
  }
  useEffect(() => {
    if (debounced !== urlSearch) setFilters({ search: debounced }, { replace: true });
  }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  // Owner numbers (once per visit)
  useEffect(() => {
    let alive = true;
    orderAdminApi.stats().then((s) => alive && setStats(s)).catch(() => {});
    return () => { alive = false; };
  }, []);

  // Load the list whenever the URL changes (or after a bulk change)
  const query = params.toString();
  const loadKey = `${query}#${reload}`;
  const loading = loadedQuery !== loadKey;
  useEffect(() => {
    let alive = true;
    const p = Object.fromEntries(new URLSearchParams(query));
    orderAdminApi.list({ ...p, per_page: 20 })
      .then(({ items, meta }) => { if (alive) { setRows(items); setMeta(meta); } })
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedQuery(`${query}#${reload}`));
    return () => { alive = false; };
  }, [query, reload, flash]);

  // Ticked rows (forgotten when the list changes)
  const selected = selection.key === loadKey ? selection.numbers : [];
  const selectedRows = rows.filter((o) => selected.includes(o.number));
  const toggle = (number) => setSelection({
    key: loadKey,
    numbers: selected.includes(number) ? selected.filter((n) => n !== number) : [...selected, number],
  });
  const allTicked = rows.length > 0 && rows.every((o) => selected.includes(o.number));
  const toggleAll = () => setSelection({ key: loadKey, numbers: allTicked ? [] : rows.map((o) => o.number) });
  const clearSelection = () => setSelection({ key: null, numbers: [] });

  const printSelected = (type) => window.open(`/admin/orders/print?type=${type}&numbers=${selected.join(',')}`, '_blank', 'noopener');

  const runBulk = async () => {
    setBulkBusy(true);
    const targets = bulk.orders.filter(bulk.action.ok);
    let done = 0;
    let failed = 0;
    for (const o of targets) {
      try {
        await orderAdminApi.update(o.number, { status: bulk.action.to });
        done += 1;
      } catch {
        failed += 1;
      }
    }
    setBulkBusy(false);
    setBulk(null);
    clearSelection();
    setReload((n) => n + 1);
    refreshOrderSummary();
    flash(`${done} ${done === 1 ? 'order' : 'orders'} updated${failed ? `, ${failed} failed` : ''}`, failed && !done ? 'error' : 'success');
  };

  const counts = meta?.status_counts ?? {};
  const allCount = Object.values(counts).reduce((a, b) => a + b, 0);
  const hasFilters = FILTERS.some((k) => params.get(k));
  const datePreset = presetOf(get('from'), get('to'));

  const isView = (view) =>
    ['status', 'payment_status', 'needs_refund'].every((k) => get(k) === (view.params[k] ?? ''));

  // A shortcut tile replaces all filters with its own, then shows the table
  const openView = (view) => {
    setParams(isView(view) ? {} : view.params);
    tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Download every order that matches the filters (CSV opens in Excel / Google Sheets)
  const exportCsv = async () => {
    setExporting(true);
    try {
      const filters = Object.fromEntries(new URLSearchParams(query));
      delete filters.page;
      const all = [];
      for (let p = 1; p <= 50; p += 1) {
        const { items, meta: m } = await orderAdminApi.list({ ...filters, per_page: 100, page: p });
        all.push(...items);
        if (p >= m.last_page) break;
      }
      const head = ['Order', 'Date', 'Channel', 'Customer', 'Phone', 'Province', 'Items', 'Total', 'Paid', 'Balance', 'Method', 'Payment', 'Status'];
      const lines = all.map((o) => [
        o.number, new Date(o.created_at).toLocaleString('en-GB'), CHANNEL_LABEL[o.channel] ?? o.channel,
        o.shipping?.name ?? '', o.shipping?.phone ?? '', o.shipping?.province ?? '', o.item_count,
        o.total, o.amount_paid, o.balance_due, PAYMENT_METHOD_LABEL[o.payment_method] ?? o.payment_method,
        ADMIN_PAYMENT_STATUS[o.payment_status]?.label ?? o.payment_status, STAGES[orderStage(o)]?.label ?? o.status,
      ]);
      const csv = [head, ...lines]
        .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\r\n');
      // BOM so Excel shows Khmer names correctly
      const url = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `gammax-orders-${ymd(new Date())}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      flash(`Exported ${all.length} ${all.length === 1 ? 'order' : 'orders'}`);
    } catch (err) {
      flash(apiError(err), 'error');
    } finally {
      setExporting(false);
    }
  };

  const today = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const compare = stats ? `vs ${shortDate(stats.period.compared_to[0])} – ${shortDate(stats.period.compared_to[1])}` : '';
  // Everything in the to-do list (calls, payments, refunds, parcels to send)
  const tasks = ORDER_VIEWS.reduce((sum, v) => sum + (summary?.[v.key] ?? 0), 0);

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {flashNode}

      {/* ===== Page header ===== */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black italic tracking-tight text-[#0B1020]">
            Order <span className="text-[#E55300]">center</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">Website, store and phone orders in one place. Start with what needs you.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className={`${chipBtn} hidden sm:inline-flex`}>
            <CalendarDays size={16} className="text-[#E55300]" /> {today}
          </span>
          <button
            type="button"
            onClick={exportCsv}
            disabled={exporting}
            className={`${chipBtn} font-bold text-slate-700 transition-colors hover:border-[#E55300] hover:text-[#E55300] disabled:opacity-60`}
          >
            {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            Export
          </button>
        </div>
      </div>

      {/* ===== Money and orders this month ===== */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          highlight
          label="Received this month"
          icon={Wallet}
          value={stats ? formatCurrency(stats.received.month) : '–'}
          delta={stats ? pct(stats.received.month, stats.received.prev) : null}
          compareLabel={compare}
          note={stats ? `Today +${formatCurrency(stats.received.today)}` : 'Loading…'}
          spark={trend(stats?.received.daily)}
        />
        <StatCard
          tone="violet"
          label="Orders this month"
          icon={ShoppingBag}
          value={stats ? stats.orders.month.toLocaleString() : '–'}
          delta={stats ? pct(stats.orders.month, stats.orders.prev) : null}
          compareLabel={compare}
          note={stats ? `${stats.orders.today} today` : 'Loading…'}
          spark={trend(stats?.orders.daily)}
        />
        <StatCard
          tone="sky"
          label="Average order"
          icon={Receipt}
          value={stats ? formatCurrency(stats.average.month) : '–'}
          delta={stats ? pct(stats.average.month, stats.average.prev) : null}
          compareLabel={compare}
          note="Per order this month"
        />
        <StatCard
          tone="rose"
          label="Still to collect"
          icon={HandCoins}
          value={stats ? formatCurrency(stats.to_collect.amount) : '–'}
          delta={null}
          note={stats ? `${stats.to_collect.orders} ${stats.to_collect.orders === 1 ? 'order' : 'orders'} not fully paid` : 'Loading…'}
        />
      </div>

      {/* ===== To do: what the team should handle now (like a seller centre's to-do list) ===== */}
      <section className={`${card} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-black italic tracking-tight text-[#0B1020]">
              To <span className="text-[#E55300]">do</span>
            </h2>
            {tasks > 0 ? (
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-[#E55300]">{tasks} {tasks === 1 ? 'task' : 'tasks'}</span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
                <CircleCheck size={13} /> All caught up
              </span>
            )}
          </div>
          {ORDER_VIEWS.some(isView) ? (
            <button
              onClick={() => setParams({})}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:border-[#E55300] hover:bg-orange-50 hover:text-[#E55300]"
            >
              <X size={13} /> Show all orders
            </button>
          ) : (
            <span className="text-xs text-slate-400">Click a number to see those orders</span>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4">
          {ORDER_VIEWS.map((view, i) => {
            const Icon = view.icon;
            const n = summary?.[view.key];
            const busy = n > 0;
            const active = isView(view);
            return (
              <button
                key={view.key}
                onClick={() => openView(view)}
                aria-pressed={active}
                className={`group relative flex items-center gap-3.5 border-slate-100 px-5 py-5 text-left transition-colors ${view.hover} ${
                  i % 2 === 0 ? 'border-r' : ''
                } ${i < 2 ? 'border-b lg:border-b-0' : ''} ${i === 1 ? 'lg:border-r' : ''} ${active ? 'bg-orange-50/60 hover:bg-orange-50/80' : ''}`}
              >
                {active && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E55300]" />}
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl transition-transform group-hover:scale-105 ${view.iconCls}`}>
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-3xl font-black italic leading-none tracking-tight ${view.num}`}>{n ?? '–'}</span>
                  <span className="mt-1.5 block truncate text-sm font-bold text-slate-800">{view.label}</span>
                  <span className={`block truncate text-xs font-medium ${busy ? view.text : 'text-emerald-600'}`}>{busy ? view.hint : '✓ All clear'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===== All orders ===== */}
      <section ref={tableRef} className={`${card} scroll-mt-28 p-6`}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black italic tracking-tight text-[#0B1020]">
            All <span className="text-[#E55300]">orders</span>
            {meta && <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 align-middle text-xs font-bold not-italic text-slate-500">{meta.total}</span>}
          </h2>
          <FilterSelect icon={ArrowUpDown} color="text-[#E55300]" label="Sort" value={get('sort') || 'newest'} onChange={(e) => setFilters({ sort: e.target.value === 'newest' ? '' : e.target.value })} plain>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </FilterSelect>
        </div>

        {/* Status tabs */}
        <div className="flex gap-0.5 overflow-x-auto rounded-2xl bg-slate-100/80 p-1.5 [scrollbar-width:none]">
          {[''].concat(TABS).map((key) => {
            const active = get('status') === key && !get('needs_refund');
            const n = key ? counts[key] ?? 0 : allCount;
            return (
              <button
                key={key || 'all'}
                onClick={() => setFilters({ status: key, needs_refund: '' })}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                  active ? 'bg-white text-[#E55300] shadow-sm shadow-slate-900/5' : 'text-slate-500 hover:bg-white/60 hover:text-slate-800'
                }`}
              >
                {key && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: ADMIN_ORDER_STATUS[key].color }} />}
                {key ? ADMIN_ORDER_STATUS[key].label : 'All'}
                <span className={`min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold ${
                  active ? 'bg-[#E55300] text-white' : n > 0 ? 'bg-white text-slate-600' : 'text-slate-400'
                }`}
                >
                  {n}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + filters */}
        <div className="flex flex-wrap items-center gap-2.5 py-4">
          <div className="relative min-w-52 flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#E55300]" />
            <input
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-[#E55300] focus:ring-2 focus:ring-[#E55300]/15"
              placeholder="Search order, name or phone"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText && (
              <button onClick={() => setSearchText('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                <X size={14} />
              </button>
            )}
          </div>
          <FilterSelect icon={Wallet} color="text-emerald-500" label="Payment" value={get('payment_status')} onChange={(e) => setFilters({ payment_status: e.target.value })}>
            <option value="">Payment: any</option>
            {Object.entries(ADMIN_PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </FilterSelect>
          <FilterSelect icon={CreditCard} color="text-violet-500" label="Payment method" value={get('payment_method')} onChange={(e) => setFilters({ payment_method: e.target.value })}>
            <option value="">Method: any</option>
            {Object.entries(PAYMENT_METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </FilterSelect>
          <FilterSelect icon={Store} color="text-sky-500" label="Channel" value={get('channel')} onChange={(e) => setFilters({ channel: e.target.value })}>
            <option value="">Channel: all</option>
            {Object.entries(CHANNEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </FilterSelect>
          <FilterSelect
            icon={CalendarDays}
            color="text-[#E55300]"
            label="Date"
            value={datePreset}
            onChange={(e) => {
              const key = e.target.value;
              if (key === 'custom') return;
              const [from, to] = key ? DATE_PRESETS[key].range() : ['', ''];
              setFilters({ from, to });
            }}
          >
            <option value="">Date: any</option>
            {Object.entries(DATE_PRESETS).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
            {datePreset === 'custom' && <option value="custom">{get('from') || '…'} → {get('to') || '…'}</option>}
          </FilterSelect>
          {hasFilters && (
            <button
              onClick={() => { setSearchText(''); setParams({}); }}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-slate-500 transition-colors hover:bg-orange-50 hover:text-[#E55300]"
            >
              <X size={15} /> Clear all
            </button>
          )}
        </div>

        {/* Ticked orders: print or move them together */}
        {selected.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#0B1020] px-3 py-2 text-sm text-white shadow-lg shadow-slate-900/20">
            <span className="px-2 font-bold">{selected.length} selected</span>
            <span className="mx-1 h-5 w-px bg-white/15" />
            <button className={bulkBtn} onClick={() => printSelected('invoice')}><FileText size={14} /> Invoices</button>
            <button className={bulkBtn} onClick={() => printSelected('packing')}><PackageCheck size={14} /> Packing slips</button>
            <span className="mx-1 h-5 w-px bg-white/15" />
            {BULK.map((action) => {
              const Icon = action.icon;
              const n = selectedRows.filter(action.ok).length;
              return (
                <button
                  key={action.to}
                  className={bulkBtn}
                  disabled={n === 0}
                  title={n === 0 ? 'None of the selected orders can do this now' : action.hint}
                  onClick={() => setBulk({ action, orders: selectedRows })}
                >
                  <Icon size={14} /> {action.label}{n > 0 && <span className="rounded bg-white/15 px-1.5 text-[11px]">{n}</span>}
                </button>
              );
            })}
            <button className={`${bulkBtn} ml-auto`} onClick={clearSelection}><X size={14} /> Clear</button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-slate-400">
                <th className="w-10 rounded-l-lg bg-slate-50 py-2.5 pl-4">
                  <input type="checkbox" className="h-4 w-4 cursor-pointer accent-[#E55300]" checked={allTicked} onChange={toggleAll} aria-label="Select all orders on this page" />
                </th>
                <th className="bg-slate-50 py-2.5 pl-2 pr-3 font-bold">Order</th>
                <th className="bg-slate-50 px-3 py-2.5 font-bold">Customer</th>
                <th className="bg-slate-50 px-3 py-2.5 text-right font-bold">Total</th>
                <th className="bg-slate-50 px-3 py-2.5 pl-8 font-bold">Payment</th>
                <th className="bg-slate-50 px-3 py-2.5 font-bold">Status</th>
                <th className="w-10 rounded-r-lg bg-slate-50 py-2.5"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <EmptyRow colSpan={7} loading={loading} text={hasFilters ? 'No orders match these filters.' : 'No orders yet.'} />
              )}
              {rows.map((o) => {
                const name = o.shipping?.name || o.customer?.name || 'Walk-in customer';
                return (
                  <tr
                    key={o.id}
                    onClick={() => navigate(`/admin/orders/${o.number}`)}
                    className={`group cursor-pointer border-b border-slate-100/80 transition-colors last:border-0 hover:bg-slate-50/70 ${
                      selected.includes(o.number) ? 'bg-orange-50/50' : ''
                    } ${loading ? 'opacity-60' : ''}`}
                  >
                    {/* orange edge = someone has to act on this order */}
                    <td className={`py-3.5 pl-4 ${needsAction(o) ? 'shadow-[inset_3px_0_0_#E55300]' : ''}`} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="h-4 w-4 cursor-pointer accent-[#E55300]"
                        checked={selected.includes(o.number)}
                        onChange={() => toggle(o.number)}
                        aria-label={`Select ${o.number}`}
                      />
                    </td>
                    <td className="py-3.5 pl-2 pr-3">
                      <Link
                        to={`/admin/orders/${o.number}`}
                        onClick={(e) => e.stopPropagation()}
                        className="font-bold text-[#0B1020] group-hover:text-[#E55300]"
                      >
                        #{o.number}
                      </Link>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {formatShort(o.created_at)} · {CHANNEL_LABEL[o.channel] ?? o.channel}
                      </p>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-3">
                        <CustomerAvatar name={name} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800">{name}</p>
                          <p className="text-xs text-slate-400">{o.shipping?.phone || o.customer?.phone || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <p className="font-extrabold text-[#0B1020] tabular-nums">{formatCurrency(o.total)}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {o.balance_due > 0 && o.amount_paid > 0
                          ? <span className="font-semibold text-amber-600">{formatCurrency(o.balance_due)} due</span>
                          : o.balance_due < 0
                            ? <span className="font-semibold text-red-600">{formatCurrency(-o.balance_due)} over</span>
                            : `${o.item_count} ${o.item_count === 1 ? 'item' : 'items'}`}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 pl-8"><PaymentLine order={o} /></td>
                    <td className="px-3 py-3.5"><StageBadge order={o} /></td>
                    <td className="py-3.5 pr-3 text-slate-300 group-hover:text-[#E55300]"><ChevronRight size={18} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="-mx-6 -mb-6 mt-2">
          <Pagination meta={meta} onPage={setPage} />
        </div>

        {page > 1 && rows.length === 0 && !loading && (
          <p className="mt-4 text-center text-sm text-slate-500">
            This page is empty. <button className="font-semibold text-[#E55300] hover:underline" onClick={() => setPage(1)}>Go to page 1</button>
          </p>
        )}
      </section>

      {bulk && (() => {
        const ok = bulk.orders.filter(bulk.action.ok).length;
        const skip = bulk.orders.length - ok;
        return (
          <Modal title={`${bulk.action.label}: ${ok} ${ok === 1 ? 'order' : 'orders'}`} onClose={() => !bulkBusy && setBulk(null)} width="max-w-md">
            <div className="space-y-3 text-sm text-slate-600">
              <p>
                {ok} of the {bulk.orders.length} selected {bulk.orders.length === 1 ? 'order' : 'orders'} will move to <b>{bulk.action.becomes}</b>.
                {skip > 0 && <> {skip} will be skipped because their status doesn’t allow it.</>}
              </p>
              {bulk.action.hint && <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">{bulk.action.hint}.</p>}
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button className={btnGhost} onClick={() => setBulk(null)} disabled={bulkBusy}>Cancel</button>
              <button className={btnPrimary} onClick={runBulk} disabled={bulkBusy || ok === 0}>
                {bulkBusy && <Loader2 size={16} className="animate-spin" />} Apply to {ok}
              </button>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}

// Compact dropdown with an icon; turns orange when a value is chosen
function FilterSelect({ icon, color = 'text-slate-400', label, value, onChange, children, plain = false }) {
  const Icon = icon;
  const on = Boolean(value) && !plain;
  return (
    <label
      className={`relative flex h-11 items-center rounded-xl border transition-colors ${
        on ? 'border-[#E55300]/40 bg-orange-50 text-[#E55300]' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
      }`}
    >
      <Icon size={16} className={`pointer-events-none absolute left-3.5 ${on ? '' : color}`} />
      <select
        aria-label={label}
        value={value}
        onChange={onChange}
        className="h-full cursor-pointer appearance-none bg-transparent pl-10 pr-9 text-sm font-semibold outline-none"
      >
        {children}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-3 opacity-60" />
    </label>
  );
}
