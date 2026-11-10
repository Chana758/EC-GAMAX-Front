import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, ChevronRight, X } from 'lucide-react';
import orderAdminApi from '../../api/orderAdminApi';
import useOrderSummary from '../../hooks/useOrderSummary';
import { ORDER_VIEWS, StatusBadge, PaymentBadge, formatDateTime } from '../../components/admin/OrderBits';
import { Pagination, EmptyRow, useFlash, useDebounced, inputCls, btnGhost, apiError } from '../../components/admin/AdminUI';
import { ADMIN_ORDER_STATUS, ADMIN_PAYMENT_STATUS, PAYMENT_METHOD_LABEL, CHANNEL_LABEL } from '../../../utils/adminConstants';
import { formatCurrency } from '../../../utils/formatCurrency';

// Status tabs, in the order an order moves
const TABS = ['pending', 'pending_confirmation', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

// Every filter lives in the URL, so the bell, the header search and the back button
// all land on the same list (e.g. /admin/orders?status=pending_confirmation).
const FILTERS = ['status', 'payment_status', 'channel', 'payment_method', 'needs_refund', 'from', 'to', 'search'];

export default function OrderListAdmin() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const summary = useOrderSummary();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loadedQuery, setLoadedQuery] = useState(null);
  const [flashNode, flash] = useFlash();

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

  // Load whenever the URL changes
  const query = params.toString();
  const loading = loadedQuery !== query;
  useEffect(() => {
    let alive = true;
    const p = Object.fromEntries(new URLSearchParams(query));
    orderAdminApi.list({ ...p, per_page: 20 })
      .then(({ items, meta }) => { if (alive) { setRows(items); setMeta(meta); } })
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedQuery(query));
    return () => { alive = false; };
  }, [query, flash]);

  const counts = meta?.status_counts ?? {};
  const allCount = Object.values(counts).reduce((a, b) => a + b, 0);
  const hasFilters = FILTERS.some((k) => params.get(k));

  const isView = (view) =>
    ['status', 'payment_status', 'needs_refund'].every((k) => get(k) === (view.params[k] ?? ''));

  // A shortcut card replaces all filters with its own
  const openView = (view) => setParams(isView(view) ? {} : view.params);

  return (
    <div className="space-y-6">
      {flashNode}

      <div>
        <h1 className="text-3xl font-extrabold italic text-slate-900">Orders</h1>
        <p className="text-sm text-slate-500">Website, store and phone orders in one place. Start with what needs you.</p>
      </div>

      {/* What needs someone now */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {ORDER_VIEWS.map((view) => {
          const Icon = view.icon;
          const n = summary?.[view.key];
          const active = isView(view);
          return (
            <button
              key={view.key}
              onClick={() => openView(view)}
              aria-pressed={active}
              className={`flex items-center gap-3 rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                active ? 'border-[#E55300] ring-2 ring-[#E55300]/20' : 'border-slate-200'
              }`}
            >
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${view.tone}`}>
                <Icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block text-2xl font-extrabold leading-7 text-slate-900">{n ?? '–'}</span>
                <span className="block truncate text-sm font-bold text-slate-700">{view.label}</span>
                <span className="block truncate text-xs text-slate-400">{view.hint}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {/* Status tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 pt-3 [scrollbar-width:none]">
          {[''].concat(TABS).map((key) => {
            const active = get('status') === key && !get('needs_refund');
            const n = key ? counts[key] ?? 0 : allCount;
            return (
              <button
                key={key || 'all'}
                onClick={() => setFilters({ status: key, needs_refund: '' })}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-3.5 pb-3 pt-1 text-sm font-semibold transition-colors ${
                  active ? 'border-[#E55300] text-[#E55300]' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {key ? ADMIN_ORDER_STATUS[key].label : 'All'}
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? 'bg-orange-100' : 'bg-slate-100 text-slate-500'}`}>{n}</span>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">
          <div className="relative min-w-56 flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              className={`${inputCls} pl-10`}
              placeholder="Order number, customer name or phone..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <select className={`${inputCls} !w-auto`} value={get('payment_status')} onChange={(e) => setFilters({ payment_status: e.target.value })} aria-label="Payment">
            <option value="">Any payment</option>
            {Object.entries(ADMIN_PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className={`${inputCls} !w-auto`} value={get('payment_method')} onChange={(e) => setFilters({ payment_method: e.target.value })} aria-label="Payment method">
            <option value="">Any method</option>
            {Object.entries(PAYMENT_METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className={`${inputCls} !w-auto`} value={get('channel')} onChange={(e) => setFilters({ channel: e.target.value })} aria-label="Channel">
            <option value="">All channels</option>
            {Object.entries(CHANNEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <div className="flex items-center gap-2">
            <input type="date" className={`${inputCls} !w-auto`} value={get('from')} max={get('to') || undefined} onChange={(e) => setFilters({ from: e.target.value })} aria-label="From date" />
            <span className="text-slate-400">–</span>
            <input type="date" className={`${inputCls} !w-auto`} value={get('to')} min={get('from') || undefined} onChange={(e) => setFilters({ to: e.target.value })} aria-label="To date" />
          </div>
          {hasFilters && (
            <button className={btnGhost} onClick={() => { setSearchText(''); setParams({}); }}>
              <X size={16} /> Clear
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3 text-center">Items</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-3 py-3"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && (
                <EmptyRow colSpan={7} loading={loading} text={hasFilters ? 'No orders match these filters.' : 'No orders yet.'} />
              )}
              {rows.map((o) => (
                <tr
                  key={o.id}
                  onClick={() => navigate(`/admin/orders/${o.number}`)}
                  className={`cursor-pointer hover:bg-orange-50/40 ${loading ? 'opacity-60' : ''}`}
                >
                  <td className="px-5 py-3">
                    <Link
                      to={`/admin/orders/${o.number}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-mono text-[13px] font-bold text-slate-800 hover:text-[#E55300]"
                    >
                      {o.number}
                    </Link>
                    <p className="text-xs text-slate-400">
                      {formatDateTime(o.created_at)} · {CHANNEL_LABEL[o.channel] ?? o.channel}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-700">{o.shipping?.name || o.customer?.name || 'Walk-in customer'}</p>
                    <p className="text-xs text-slate-400">{o.shipping?.phone || o.customer?.phone || ''}</p>
                  </td>
                  <td className="px-5 py-3 text-center text-slate-600">{o.item_count}</td>
                  <td className="px-5 py-3 text-right">
                    <p className="font-bold text-slate-800">{formatCurrency(o.total)}</p>
                    {o.amount_paid > 0 && o.balance_due > 0 && (
                      <p className="text-xs font-semibold text-amber-600">Due {formatCurrency(o.balance_due)}</p>
                    )}
                    {o.balance_due < 0 && (
                      <p className="text-xs font-semibold text-red-600">Over {formatCurrency(-o.balance_due)}</p>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-col items-start gap-1">
                      <PaymentBadge status={o.payment_status} />
                      <span className="text-xs text-slate-400">{PAYMENT_METHOD_LABEL[o.payment_method] ?? o.payment_method}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-3 py-3 text-slate-300"><ChevronRight size={18} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination meta={meta} onPage={setPage} />
      </div>

      {page > 1 && rows.length === 0 && !loading && (
        <p className="text-center text-sm text-slate-500">
          This page is empty. <button className="font-semibold text-[#E55300] hover:underline" onClick={() => setPage(1)}>Go to page 1</button>
        </p>
      )}
    </div>
  );
}
