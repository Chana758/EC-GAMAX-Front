import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Search, Loader2, ChevronDown, X } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useAdminList from '../../hooks/useAdminList';
import { Pagination, inputCls, btnGhost } from '../../components/admin/AdminUI';
import { ADMIN_ORDER_STATUS } from '../../../utils/adminConstants';

// Filter value (API "group") -> label
const GROUPS = [
  { value: '', label: 'Everything' },
  { value: 'orders', label: 'Orders' },
  { value: 'money', label: 'Payments & refunds' },
  { value: 'products', label: 'Products & stock' },
  { value: 'catalog', label: 'Categories & brands' },
  { value: 'banners', label: 'Banners' },
  { value: 'coupons', label: 'Coupons' },
  { value: 'reviews', label: 'Reviews & questions' },
  { value: 'waiting', label: 'Waiting list' },
  { value: 'users', label: 'Users' },
  { value: 'settings', label: 'Settings' },
];

// First part of the action ("variant.updated" -> variant) -> badge
const BADGE = {
  order: { label: 'Order', cls: 'bg-sky-50 text-sky-700' },
  payment: { label: 'Money', cls: 'bg-emerald-50 text-emerald-700' },
  product: { label: 'Product', cls: 'bg-orange-50 text-[#E55300]' },
  variant: { label: 'Option', cls: 'bg-orange-50 text-[#E55300]' },
  category: { label: 'Category', cls: 'bg-violet-50 text-violet-700' },
  brand: { label: 'Brand', cls: 'bg-violet-50 text-violet-700' },
  banner: { label: 'Banner', cls: 'bg-pink-50 text-pink-700' },
  coupon: { label: 'Coupon', cls: 'bg-amber-50 text-amber-700' },
  review: { label: 'Review', cls: 'bg-yellow-50 text-yellow-700' },
  question: { label: 'Question', cls: 'bg-yellow-50 text-yellow-700' },
  stock_alert: { label: 'Waiting list', cls: 'bg-teal-50 text-teal-700' },
  user: { label: 'User', cls: 'bg-slate-100 text-slate-700' },
  settings: { label: 'Settings', cls: 'bg-slate-900 text-white' },
};

const START = { group: '', user_id: '', search: '', from: '', to: '', page: 1 };

const clean = (f) => Object.fromEntries(Object.entries(f).filter(([, v]) => v !== '' && v !== null));
const time = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
const dayKey = (iso) => new Date(iso).toDateString();

function dayLabel(iso) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

const initials = (name = '?') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

// Admin > Activity log: who changed prices, stock, orders, money and settings, and when (admins only)
export default function ActivityLogAdmin() {
  const [filters, setFilters] = useState(START);
  const [search, setSearch] = useState('');
  const { rows, meta, loading } = useAdminList(shopAdminApi.activity, clean(filters));
  const [open, setOpen] = useState(() => new Set());

  const set = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value, page: 1 }));
  const filtered = filters.group || filters.user_id || filters.search || filters.from || filters.to;
  const toggle = (id) => setOpen((s) => {
    const next = new Set(s);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  // Rows come newest first: start a new day heading whenever the date changes
  const days = [];
  rows.forEach((r) => {
    const last = days[days.length - 1];
    if (last && last.key === dayKey(r.created_at)) last.rows.push(r);
    else days.push({ key: dayKey(r.created_at), label: dayLabel(r.created_at), rows: [r] });
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold italic text-slate-900">Activity log</h1>
        <p className="text-sm text-slate-500">Who changed what in the admin: prices, stock, orders, payments, coupons and settings. Kept for one year.</p>
      </div>

      <div className="grid gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_auto_auto_auto]">
        <form className="relative" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, search: search.trim(), page: 1 })); }}>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Order number, product, coupon code…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className={inputCls} value={filters.group} onChange={set('group')} aria-label="What">
          {GROUPS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
        </select>
        <select className={inputCls} value={filters.user_id} onChange={set('user_id')} aria-label="Who">
          <option value="">Everyone</option>
          {(meta?.people ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input type="date" className={inputCls} value={filters.from} onChange={set('from')} aria-label="From" />
        <input type="date" className={inputCls} value={filters.to} onChange={set('to')} aria-label="To" />
        {filtered ? (
          <button type="button" className={btnGhost} onClick={() => { setSearch(''); setFilters(START); }}>
            <X size={16} /> Clear
          </button>
        ) : <span className="hidden xl:block" />}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">
            {loading ? (
              <Loader2 className="mx-auto animate-spin text-[#E55300]" />
            ) : (
              <>
                <History className="mx-auto mb-2 text-slate-300" size={32} />
                {filtered ? 'Nothing matches these filters.' : 'No changes yet. Edits made in the admin will show up here.'}
              </>
            )}
          </div>
        ) : (
          <div className={loading ? 'opacity-60 transition-opacity' : ''}>
            {days.map((day) => (
              <section key={day.key}>
                <h2 className="border-b border-slate-100 bg-slate-50 px-5 py-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                  {day.label}
                </h2>
                <ul className="divide-y divide-slate-100">
                  {day.rows.map((r) => <Entry key={r.id} row={r} open={open.has(r.id)} onToggle={() => toggle(r.id)} />)}
                </ul>
              </section>
            ))}
          </div>
        )}
        <Pagination meta={meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>
    </div>
  );
}

function Entry({ row, open, onToggle }) {
  const kind = row.action.split('.')[0];
  const badge = BADGE[kind] ?? { label: kind, cls: 'bg-slate-100 text-slate-600' };
  const changes = row.changes ? Object.entries(row.changes) : [];
  const orderNumber = row.type === 'order' ? row.subject_label : null;

  return (
    <li className="px-5 py-3.5">
      <div className="flex items-start gap-3">
        <span className="w-12 shrink-0 pt-1 text-xs font-semibold tabular-nums text-slate-400">{time(row.created_at)}</span>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#FF8A3D] to-[#E55300] text-[11px] font-bold text-white" title={row.user?.name}>
          {initials(row.user?.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-700">
            <span className="font-bold text-slate-900">{row.user?.name ?? 'Deleted account'}</span>{' '}
            {row.description}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full px-2 py-0.5 font-bold ${badge.cls}`}>{badge.label}</span>
            {orderNumber && <Link to={`/admin/orders/${orderNumber}`} className="font-semibold text-[#E55300] hover:underline">Open order</Link>}
            {row.ip && <span className="text-slate-400">IP {row.ip}</span>}
            {changes.length > 0 && (
              <button type="button" onClick={onToggle} className="flex items-center gap-1 font-semibold text-slate-500 hover:text-[#E55300]" aria-expanded={open}>
                {open ? 'Hide' : 'Show'} {changes.length} change{changes.length === 1 ? '' : 's'}
                <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
            )}
          </div>

          {open && changes.length > 0 && (
            <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-bold uppercase tracking-wide text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Field</th>
                    <th className="px-3 py-2">Before</th>
                    <th className="px-3 py-2">After</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {changes.map(([field, [before, after]]) => (
                    <tr key={field} className="align-top">
                      <td className="whitespace-nowrap px-3 py-2 font-semibold capitalize text-slate-600">{fieldName(field)}</td>
                      <td className="px-3 py-2 text-slate-400 line-through decoration-slate-300">{show(field, before, row.type)}</td>
                      <td className="px-3 py-2 font-semibold text-slate-800">{show(field, after, row.type)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

const fieldName = (field) => field.replaceAll('.', ' › ').replaceAll('_', ' ');

function show(field, value, type) {
  if (value === null || value === undefined || value === '') return '—';
  if (value === true) return 'Yes';
  if (value === false) return 'No';
  if (type === 'order' && field === 'status') return ADMIN_ORDER_STATUS[value]?.label ?? value;
  if (Array.isArray(value) && value.every((v) => typeof v !== 'object')) return value.join(', ') || '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}
