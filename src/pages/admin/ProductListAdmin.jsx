import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Layers, ImageOff } from 'lucide-react';
import productAdminApi from '../../api/productAdminApi';
import categoryAdminApi from '../../api/categoryAdminApi';
import ProductFormModal from '../../components/admin/ProductFormModal';
import VariantManager from '../../components/admin/VariantManager';
import { ConfirmDialog, Pagination, EmptyRow, inputCls, btnPrimary, iconAction } from '../../components/admin/AdminUI';
import { apiError, toImageUrl } from '../../components/admin/adminHelpers';
import useFlash from '../../hooks/useFlash';
import useDebounced from '../../hooks/useDebounced';

export default function ProductListAdmin({ startWithForm = false }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [categories, setCategories] = useState([]);

  const [page, setPage] = useState(1);
  // ?search= comes from the header search
  const [params] = useSearchParams();
  const urlSearch = params.get('search');
  const [search, setSearch] = useState(urlSearch ?? '');
  const [seenSearch, setSeenSearch] = useState(urlSearch);
  if (urlSearch !== seenSearch) {
    setSeenSearch(urlSearch);
    if (urlSearch !== null) setSearch(urlSearch);
  }
  const debounced = useDebounced(search);
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');

  const [editing, setEditing] = useState(startWithForm ? 'new' : null);     // null | 'new' | product
  const [variantsOf, setVariantsOf] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [flashNode, flash] = useFlash();

  // categories for the filter + form dropdown
  useEffect(() => {
    categoryAdminApi.list({ per_page: 100 })
      .then(({ items }) => setCategories(items))
      .catch((err) => flash(apiError(err), 'error'));
  }, [flash]);

  // New search or filter -> back to page 1 (adjusted while rendering, so no extra request)
  const filtersKey = `${debounced}|${categoryId}|${status}`;
  const [pageFor, setPageFor] = useState(filtersKey);
  if (pageFor !== filtersKey) {
    setPageFor(filtersKey);
    setPage(1);
  }

  // Same pattern as OrderListAdmin: `loading` until the answer for the current
  // page/filters (or the latest reload) has arrived. Old answers are ignored.
  const [reload, setReload] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);
  const loadKey = `${page}|${filtersKey}|${reload}`;
  const loading = loadedKey !== loadKey;
  useEffect(() => {
    let alive = true;
    productAdminApi.list({
      page,
      per_page: 15,
      search: debounced || undefined,
      category_id: categoryId || undefined,
      is_active: status === '' ? undefined : status,
    })
      .then(({ items, meta }) => { if (alive) { setRows(items); setMeta(meta); } })
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedKey(`${page}|${debounced}|${categoryId}|${status}|${reload}`));
    return () => { alive = false; };
  }, [page, debounced, categoryId, status, reload, flash]);

  // Ask the API again (after a save or a delete)
  const load = () => setReload((n) => n + 1);

  // close the form; if we arrived via /admin/products/new, go back to the list URL
  const closeForm = () => {
    setEditing(null);
    if (startWithForm) navigate('/admin/products', { replace: true });
  };


  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await productAdminApi.remove(deleting.id);
      setDeleting(null); flash('Product deleted'); load();
    } catch (err) {
      setDeleting(null);
      flash(apiError(err), 'error'); // e.g. "Cannot delete a product that still has variants."
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {flashNode}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Products</h1>
          <p className="text-sm text-slate-500">Manage what the store sells, with prices and stock per variant.</p>
        </div>
        <button className={btnPrimary} onClick={() => setEditing('new')}>
          <Plus size={18} /> Add product
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">
          <div className="relative min-w-56 flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-10`} placeholder="Search by product name..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className={`${inputCls} !w-auto`} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className={`${inputCls} !w-auto`} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Any status</option>
            <option value="1">Visible</option>
            <option value="0">Hidden</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Variants</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && <EmptyRow colSpan={5} loading={loading} text="No products match. Try another filter or add a product." />}
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50">
                        {p.image
                          ? <img src={toImageUrl(p.image)} alt="" className="h-full w-full object-contain" />
                          : <ImageOff size={18} className="text-slate-300" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-800">{p.name}</p>
                        <p className="truncate text-xs text-slate-400">{[p.brand, p.series].filter(Boolean).join(' · ')}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-600">{p.category?.name ?? '—'}</td>
                  <td className="px-5 py-3">
                    <button
                      onClick={() => setVariantsOf(p)}
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.variants_count > 0 ? 'bg-orange-50 text-[#E55300]' : 'bg-red-50 text-red-600'}`}
                    >
                      {p.variants_count ?? 0} {p.variants_count === 1 ? 'variant' : 'variants'}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${p.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {p.is_active ? 'Visible' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button className={iconAction} aria-label={`Manage variants of ${p.name}`} title="Variants" onClick={() => setVariantsOf(p)}><Layers size={16} /></button>
                      <button className={iconAction} aria-label={`Edit ${p.name}`} title="Edit" onClick={() => setEditing(p)}><Pencil size={16} /></button>
                      <button className={`${iconAction} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600`} aria-label={`Delete ${p.name}`} title="Delete" onClick={() => setDeleting(p)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination meta={meta} onPage={setPage} />
      </div>

      {editing && (
        <ProductFormModal
          product={editing === 'new' ? null : editing}
          categories={categories}
          onClose={closeForm}
          onSaved={(msg) => { closeForm(); flash(msg); load(); }}
        />
      )}

      {variantsOf && (
        <VariantManager
          product={variantsOf}
          flash={flash}
          onClose={() => setVariantsOf(null)}
          onChanged={load}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete product"
          message={`Delete “${deleting.name}”? Delete its variants first — a product that still has variants can’t be deleted.`}
          busy={deleteBusy}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}