import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Eye, EyeOff, Trash2, Search, Loader2 } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useAdminList from '../../hooks/useAdminList';
import useFlash from '../../hooks/useFlash';
import { ConfirmDialog, Pagination, inputCls, iconAction } from '../../components/admin/AdminUI';
import AdminTabs from '../../components/admin/AdminTabs';
import { apiError, toImageUrl } from '../../components/admin/adminHelpers';

const date = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const Stars = ({ n }) => (
  <span className="flex items-center gap-0.5 text-orange-400" aria-label={`${n} stars`}>
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={14} fill={i <= n ? 'currentColor' : 'none'} className={i <= n ? '' : 'text-slate-300'} />)}
  </span>
);

// Admin > Reviews: every review customers wrote (only buyers who received the product can).
// Hide one that breaks the rules; admins can delete spam.
export default function ReviewsAdmin() {
  const [filters, setFilters] = useState({ status: 'all', rating: '', search: '', page: 1 });
  const [search, setSearch] = useState('');
  const { rows, meta, loading, setRows, reload } = useAdminList(shopAdminApi.reviews, {
    page: filters.page,
    status: filters.status === 'all' ? undefined : filters.status,
    rating: filters.rating || undefined,
    search: filters.search || undefined,
  });
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [flashNode, flash] = useFlash();

  const set = (patch) => setFilters((f) => ({ ...f, page: 1, ...patch }));

  const toggle = async (r) => {
    setBusyId(r.id);
    try {
      const res = await shopAdminApi.updateReview(r.id, { is_visible: !r.is_visible });
      setRows((list) => list.map((x) => (x.id === r.id ? res.data : x)));
      flash(res.message);
    } catch (err) {
      flash(apiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    setBusyId(deleting.id);
    try {
      await shopAdminApi.deleteReview(deleting.id);
      flash('Review deleted.');
      setDeleting(null);
      reload();
    } catch (err) {
      flash(apiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {flashNode}
      <div>
        <h1 className="text-3xl font-extrabold italic text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-500">Written by customers who received the product. Hidden reviews don't count in the product's stars.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <AdminTabs
          value={filters.status}
          onChange={(status) => set({ status })}
          tabs={[{ value: 'all', label: 'All' }, { value: 'visible', label: 'Shown' }, { value: 'hidden', label: 'Hidden', count: meta?.hidden ?? 0 }]}
        />
        <select className={`${inputCls} w-auto`} value={filters.rating} onChange={(e) => set({ rating: e.target.value })}>
          <option value="">All stars</option>
          {[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>{s} star{s > 1 ? 's' : ''}</option>)}
        </select>
        <form className="relative min-w-[220px] flex-1" onSubmit={(e) => { e.preventDefault(); set({ search: search.trim() }); }}>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} placeholder="Product, customer or words in the review" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">
            {loading ? <Loader2 className="mx-auto animate-spin text-[#E55300]" /> : 'No reviews here yet.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((r) => (
              <li key={r.id} className={`flex flex-col gap-4 p-4 lg:flex-row lg:items-start ${r.is_visible ? '' : 'bg-slate-50/80'}`}>
                <div className="flex min-w-0 flex-1 gap-4">
                  {r.product?.image && <img src={toImageUrl(r.product.image)} alt="" className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 object-contain p-1" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Stars n={r.rating} />
                      {!r.is_visible && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-600">Hidden</span>}
                    </div>
                    {r.title && <p className="mt-1 font-bold text-slate-900">{r.title}</p>}
                    <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{r.comment}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      {r.customer?.name} ({r.customer?.email}) · {date(r.created_at)} ·{' '}
                      {r.product && <Link to={`/product/${r.product.slug}`} target="_blank" className="font-semibold text-[#E55300] hover:underline">{r.product.name}</Link>}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button className={iconAction} onClick={() => toggle(r)} disabled={busyId === r.id} title={r.is_visible ? 'Hide from the product page' : 'Show on the product page'}>
                    {r.is_visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button className={iconAction} onClick={() => setDeleting(r)} title="Delete (admins only)">
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination meta={meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>

      {deleting && (
        <ConfirmDialog
          title="Delete this review?"
          message="It is removed for good. To keep it but not show it, hide it instead."
          busy={busyId === deleting.id}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
