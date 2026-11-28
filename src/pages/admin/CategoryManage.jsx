import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Loader2 } from 'lucide-react';
import categoryAdminApi from '../../api/categoryAdminApi';
import { Modal, ConfirmDialog, Field, Pagination, EmptyRow, inputCls, btnPrimary, btnGhost, iconAction } from '../../components/admin/AdminUI';
import { apiError, fieldErrors } from '../../components/admin/adminHelpers';
import useFlash from '../../hooks/useFlash';
import useDebounced from '../../hooks/useDebounced';

const EMPTY = { name: '', slug: '', icon: '', sort_order: 0 };

export default function CategoryManage({ startWithForm = false }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debounced = useDebounced(search);
  // New search -> back to page 1 (adjusted while rendering, so no extra request)
  const [pageFor, setPageFor] = useState(debounced);
  if (pageFor !== debounced) {
    setPageFor(debounced);
    setPage(1);
  }

  const [editing, setEditing] = useState(startWithForm ? 'new' : null);   // null | 'new' | category
  const [deleting, setDeleting] = useState(null);
  const [flashNode, flash] = useFlash();

  // Same pattern as OrderListAdmin: `loading` until the answer for the current
  // page/search (or the latest reload) has arrived. Old answers are ignored.
  const [reload, setReload] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);
  const loadKey = `${page}|${debounced}|${reload}`;
  const loading = loadedKey !== loadKey;
  useEffect(() => {
    let alive = true;
    categoryAdminApi.list({ page, search: debounced || undefined, per_page: 15 })
      .then(({ items, meta }) => { if (alive) { setRows(items); setMeta(meta); } })
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedKey(`${page}|${debounced}|${reload}`));
    return () => { alive = false; };
  }, [page, debounced, reload, flash]);

  // Ask the API again (after a save or a delete)
  const load = () => setReload((n) => n + 1);

  // close the form; if we arrived via /admin/categories/new, go back to the list URL
  const closeForm = () => {
    setEditing(null);
    if (startWithForm) navigate('/admin/categories', { replace: true });
  };


  return (
    <div className="space-y-6">
      {flashNode}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Categories</h1>
          <p className="text-sm text-slate-500">Group products so customers can find them.</p>
        </div>
        <button className={btnPrimary} onClick={() => setEditing('new')}>
          <Plus size={18} /> Add category
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-10`} placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Icon</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && <EmptyRow colSpan={5} loading={loading} text="No categories yet. Add your first one." />}
              {rows.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-semibold text-slate-800">{c.name}</td>
                  <td className="px-5 py-3.5 text-slate-500">{c.slug}</td>
                  <td className="px-5 py-3.5 text-slate-500">{c.icon || '—'}</td>
                  <td className="px-5 py-3.5 text-slate-500">{c.sort_order}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button className={iconAction} aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)}><Pencil size={16} /></button>
                      <button className={`${iconAction} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600`} aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}><Trash2 size={16} /></button>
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
        <CategoryForm
          category={editing === 'new' ? null : editing}
          onClose={closeForm}
          onSaved={(msg) => { closeForm(); flash(msg); load(); }}
        />
      )}

      {deleting && (
        <DeleteCategory
          category={deleting}
          onClose={() => setDeleting(null)}
          onDone={() => { setDeleting(null); flash('Category deleted'); load(); }}
          onError={(msg) => { setDeleting(null); flash(msg, 'error'); }}
        />
      )}
    </div>
  );
}

function CategoryForm({ category, onClose, onSaved }) {
  const [form, setForm] = useState(category ? {
    name: category.name, slug: category.slug, icon: category.icon ?? '', sort_order: category.sort_order ?? 0,
  } : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [topError, setTopError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setTopError('');

    const payload = {
      name: form.name.trim(),
      icon: form.icon.trim() || null,
      sort_order: Number(form.sort_order) || 0,
    };
    if (form.slug.trim()) payload.slug = form.slug.trim(); // empty -> backend builds it from the name

    try {
      if (category) await categoryAdminApi.update(category.id, payload);
      else await categoryAdminApi.create(payload);
      onSaved(category ? 'Category updated' : 'Category created');
    } catch (err) {
      setErrors(fieldErrors(err));
      setTopError(err?.response?.status === 422 ? '' : apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={category ? 'Edit category' : 'Add category'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {topError && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{topError}</p>}
        <Field label="Name" error={errors.name}>
          <input className={inputCls} value={form.name} onChange={set('name')} required autoFocus />
        </Field>
        <Field label="Slug" error={errors.slug} hint="Leave empty to generate it from the name.">
          <input className={inputCls} value={form.slug} onChange={set('slug')} />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Icon" error={errors.icon}>
            <input className={inputCls} value={form.icon} onChange={set('icon')} placeholder="e.g. cpu" />
          </Field>
          <Field label="Sort order" error={errors.sort_order}>
            <input type="number" min="0" className={inputCls} value={form.sort_order} onChange={set('sort_order')} />
          </Field>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button className={btnPrimary} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {category ? 'Save changes' : 'Create category'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteCategory({ category, onClose, onDone, onError }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await categoryAdminApi.remove(category.id);
      onDone();
    } catch (err) {
      onError(apiError(err)); // e.g. "Cannot delete a category that still has products."
    }
  };

  return (
    <ConfirmDialog
      title="Delete category"
      message={`Delete “${category.name}”? A category that still has products can’t be deleted.`}
      busy={busy}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}