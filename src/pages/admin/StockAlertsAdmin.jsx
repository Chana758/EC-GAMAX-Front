import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Users, Search, Loader2, Mail, Trash2, ChevronDown, PackageOpen, ExternalLink } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useAdminList from '../../hooks/useAdminList';
import useFlash from '../../hooks/useFlash';
import usePermission from '../../hooks/usePermission';
import { Pagination, inputCls, iconAction, btnGhost } from '../../components/admin/AdminUI';
import AdminTabs from '../../components/admin/AdminTabs';
import { apiError, toImageUrl } from '../../components/admin/adminHelpers';

// Stable fetcher for useAdminList: the emails waiting for one option
const fetchEmails = (params) => shopAdminApi.stockAlertEmails(params.variantId).then((data) => ({ data, meta: null }));

const date = (iso) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

// Admin > Waiting list: sold-out options customers asked about with "Notify me".
// The emails go out by themselves when stock comes back; this page shows what to restock first.
export default function StockAlertsAdmin() {
  const [filters, setFilters] = useState({ status: 'waiting', search: '', page: 1 });
  const [search, setSearch] = useState('');
  const { rows, meta, loading, setRows } = useAdminList(shopAdminApi.stockAlerts, filters);
  const [open, setOpen] = useState(null); // variant_id whose emails are shown
  const [flashNode, flash] = useFlash();

  return (
    <div className="space-y-6">
      {flashNode}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Waiting list</h1>
          <p className="max-w-2xl text-sm text-slate-500">
            Customers who tapped “Notify me” on a sold-out option. Each one gets an email by itself as soon as the option is back in stock.
          </p>
        </div>
        <div className="flex gap-3">
          <Summary icon={Users} label="People waiting" value={meta?.people} />
          <Summary icon={BellRing} label="Options asked for" value={meta?.options} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <AdminTabs
          value={filters.status}
          onChange={(status) => { setOpen(null); setFilters((f) => ({ ...f, status, page: 1 })); }}
          tabs={[{ value: 'waiting', label: 'Waiting', count: meta?.options ?? 0 }, { value: 'all', label: 'All, incl. emailed' }]}
        />
        <form className="relative min-w-[220px] flex-1" onSubmit={(e) => { e.preventDefault(); setOpen(null); setFilters((f) => ({ ...f, search: search.trim(), page: 1 })); }}>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Product or option name" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">
            {loading ? (
              <Loader2 className="mx-auto animate-spin text-[#E55300]" />
            ) : (
              <>
                <PackageOpen className="mx-auto mb-2 text-slate-300" size={32} />
                {filters.status === 'waiting' ? 'Nobody is waiting for a sold-out option right now.' : 'No “Notify me” requests yet.'}
              </>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((r) => (
              <WaitingRow
                key={r.variant_id}
                row={r}
                open={open === r.variant_id}
                onToggle={() => setOpen((v) => (v === r.variant_id ? null : r.variant_id))}
                onRemoved={(wasWaiting, message) => {
                  setRows((list) => list.map((x) => (x.variant_id === r.variant_id
                    ? { ...x, waiting: x.waiting - (wasWaiting ? 1 : 0), notified: x.notified - (wasWaiting ? 0 : 1) }
                    : x)));
                  flash(message);
                }}
                onError={(err) => flash(apiError(err), 'error')}
              />
            ))}
          </ul>
        )}
        <Pagination meta={meta} onPage={(page) => { setOpen(null); setFilters((f) => ({ ...f, page })); }} />
      </div>
    </div>
  );
}

function Summary({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-4 py-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#E55300] text-white shadow-lg shadow-[#E55300]/30"><Icon size={18} /></span>
      <div>
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <p className="text-xl font-extrabold text-slate-900">{value ?? '—'}</p>
      </div>
    </div>
  );
}

function WaitingRow({ row, open, onToggle, onRemoved, onError }) {
  const p = row.product;
  const img = toImageUrl(p?.image);

  return (
    <li>
      <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
            {img ? <img src={img} alt="" className="h-full w-full object-contain p-1" /> : <PackageOpen className="text-slate-300" />}
          </div>
          <div className="min-w-0">
            <p className="truncate font-bold text-slate-900">{p?.name ?? 'Deleted product'}</p>
            <p className="truncate text-sm text-slate-500">{row.title}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
              {row.available ? (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                  In stock · {row.stock_quantity}{row.waiting > 0 ? ' · emails going out' : ''}
                </span>
              ) : (
                <span className="rounded-full bg-red-50 px-2.5 py-0.5 font-bold text-red-600">Out of stock</span>
              )}
              {p && !p.is_active && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-slate-500">Hidden from the store</span>}
              <span className="text-slate-400">Last asked {date(row.last_asked_at)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-center">
            <p className="text-2xl font-extrabold text-[#E55300]">{row.waiting}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Waiting</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-extrabold text-slate-300">{row.notified}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Emailed</p>
          </div>
          <div className="flex gap-2">
            {p && (
              <Link className={btnGhost} to={`/admin/products?search=${encodeURIComponent(p.name)}`} title="Open the product to add stock">
                Restock
              </Link>
            )}
            {p && (
              <a className={iconAction} href={`/product/${p.slug}`} target="_blank" rel="noreferrer" title="See it in the store"><ExternalLink size={16} /></a>
            )}
            <button className={iconAction} onClick={onToggle} aria-expanded={open} title={open ? 'Hide emails' : 'Show emails'}>
              <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {open && <Emails variantId={row.variant_id} onRemoved={onRemoved} onError={onError} />}
    </li>
  );
}

// Emails waiting for one option (loaded when the row is opened)
function Emails({ variantId, onRemoved, onError }) {
  const { hasPermission } = usePermission();
  const canRemove = hasPermission('stock_alert.delete');
  const { rows, loading, setRows } = useAdminList(fetchEmails, { variantId });
  const [busyId, setBusyId] = useState(null);

  const remove = async (a) => {
    setBusyId(a.id);
    try {
      const res = await shopAdminApi.deleteStockAlert(a.id);
      setRows((list) => list.filter((x) => x.id !== a.id));
      onRemoved(!a.notified_at, res.message);
    } catch (err) {
      onError(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 md:pl-24">
      {loading && rows.length === 0 ? (
        <Loader2 className="my-2 animate-spin text-[#E55300]" size={18} />
      ) : rows.length === 0 ? (
        <p className="py-2 text-sm text-slate-400">No one left on this list.</p>
      ) : (
        <ul className="divide-y divide-slate-200/70">
          {rows.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm">
              <a href={`mailto:${a.email}`} className="flex min-w-0 items-center gap-1.5 font-semibold text-slate-700 hover:text-[#E55300]">
                <Mail size={14} className="shrink-0" /><span className="truncate">{a.email}</span>
              </a>
              {a.name && <span className="text-slate-400">{a.name}</span>}
              <span className="text-xs text-slate-400">asked {date(a.created_at)}</span>
              {a.notified_at && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Emailed {date(a.notified_at)}</span>}
              {canRemove && (
                <button
                  className={`${iconAction} ml-auto h-8 w-8 hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600`}
                  disabled={busyId === a.id}
                  onClick={() => remove(a)}
                  title="Remove (fake or mistyped email)"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
