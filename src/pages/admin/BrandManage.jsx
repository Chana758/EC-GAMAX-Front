import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Loader2, ImagePlus, X, Tag } from 'lucide-react';
import brandAdminApi from '../../api/brandAdminApi';
import { Modal, ConfirmDialog, Field, EmptyRow, inputCls, btnPrimary, btnGhost, iconAction } from '../../components/admin/AdminUI';
import { apiError, fieldErrors, toImageUrl } from '../../components/admin/adminHelpers';
import useFlash from '../../hooks/useFlash';
import useDebounced from '../../hooks/useDebounced';
import usePermission from '../../hooks/usePermission';

const EMPTY = { name: '', logo: '', sort_order: 0 };

// Admin > Brands: names and logos used on products ("ASUS", "MSI"...).
// Renaming a brand renames it on every product at once.
export default function BrandManage({ startWithForm = false }) {
  const navigate = useNavigate();
  const { hasPermission } = usePermission();
  const canCreate = hasPermission('brand.create');
  const canEdit = hasPermission('brand.update');
  const canDelete = hasPermission('brand.delete');

  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const debounced = useDebounced(search);
  const [editing, setEditing] = useState(startWithForm ? 'new' : null); // null | 'new' | brand
  const [deleting, setDeleting] = useState(null);
  const [flashNode, flash] = useFlash();

  // `loading` until the answer for the current search (or the latest reload) has arrived
  const [reload, setReload] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);
  const loadKey = `${debounced}|${reload}`;
  const loading = loadedKey !== loadKey;
  useEffect(() => {
    let alive = true;
    brandAdminApi.list({ search: debounced || undefined })
      .then((items) => alive && setRows(items))
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedKey(`${debounced}|${reload}`));
    return () => { alive = false; };
  }, [debounced, reload, flash]);

  const load = () => setReload((n) => n + 1);

  const closeForm = () => {
    setEditing(null);
    if (startWithForm) navigate('/admin/brands', { replace: true });
  };

  return (
    <div className="space-y-6">
      {flashNode}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Brands</h1>
          <p className="text-sm text-slate-500">Brand names and logos used on products. A new brand typed in the product form also appears here.</p>
        </div>
        {canCreate && (
          <button className={btnPrimary} onClick={() => setEditing('new')}>
            <Plus size={18} /> Add brand
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="relative w-full max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-10`} placeholder="Search brands..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {!loading && <span className="text-sm text-slate-400">{rows.length} brand{rows.length === 1 ? '' : 's'}</span>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3">Brand</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Products</th>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 && <EmptyRow colSpan={5} loading={loading} text={debounced ? 'No brand matches this search.' : 'No brands yet. Add your first one.'} />}
              {rows.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Logo src={b.logo} name={b.name} />
                      <span className="font-semibold text-slate-800">{b.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{b.slug}</td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${b.products_count > 0 ? 'bg-orange-50 text-[#E55300]' : 'bg-slate-100 text-slate-400'}`}>
                      {b.products_count ?? 0}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{b.sort_order}</td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      {canEdit && <button className={iconAction} aria-label={`Edit ${b.name}`} onClick={() => setEditing(b)}><Pencil size={16} /></button>}
                      {canDelete && (
                        <button
                          className={`${iconAction} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600 disabled:cursor-not-allowed disabled:opacity-40`}
                          aria-label={`Delete ${b.name}`}
                          disabled={b.products_count > 0}
                          title={b.products_count > 0 ? 'Move its products to another brand first' : 'Delete'}
                          onClick={() => setDeleting(b)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <BrandForm
          brand={editing === 'new' ? null : editing}
          onClose={closeForm}
          onSaved={(msg) => { closeForm(); flash(msg); load(); }}
        />
      )}

      {deleting && (
        <DeleteBrand
          brand={deleting}
          onClose={() => setDeleting(null)}
          onDone={() => { setDeleting(null); flash('Brand deleted'); load(); }}
          onError={(msg) => { setDeleting(null); flash(msg, 'error'); }}
        />
      )}
    </div>
  );
}

function Logo({ src, name, size = 'h-10 w-10' }) {
  const url = toImageUrl(src);
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-100 bg-white ${size}`}>
      {url ? <img src={url} alt={name} className="h-full w-full object-contain p-1" /> : <Tag size={16} className="text-slate-300" />}
    </span>
  );
}

function BrandForm({ brand, onClose, onSaved }) {
  const [form, setForm] = useState(brand ? { name: brand.name, logo: brand.logo ?? '', sort_order: brand.sort_order ?? 0 } : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [topError, setTopError] = useState('');
  const fileRef = useRef(null);
  // Logos uploaded while this form is open: the unused ones are removed again
  const uploaded = useRef([]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const removeUnused = (keep) => {
    uploaded.current
      .filter((path) => path !== keep)
      .forEach((path) => brandAdminApi.deleteImage(path).catch(() => {}));
    uploaded.current = [];
  };

  const cancel = () => {
    removeUnused(null);
    onClose();
  };

  const upload = async (file) => {
    setUploading(true);
    setErrors((prev) => ({ ...prev, logo: undefined }));
    try {
      const { path } = await brandAdminApi.uploadLogo(file);
      uploaded.current.push(path);
      setForm((f) => ({ ...f, logo: path }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, logo: apiError(err, 'Upload failed. Use JPG, PNG or WEBP under 2 MB.') }));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setTopError('');

    const payload = {
      name: form.name.trim(),
      logo: form.logo || null,
      sort_order: Number(form.sort_order) || 0,
    };

    try {
      if (brand) await brandAdminApi.update(brand.id, payload);
      else await brandAdminApi.create(payload);
      removeUnused(payload.logo);
      onSaved(brand ? 'Brand updated' : 'Brand created');
    } catch (err) {
      setErrors(fieldErrors(err));
      setTopError(err?.response?.status === 422 ? '' : apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={brand ? 'Edit brand' : 'Add brand'} onClose={cancel}>
      <form onSubmit={submit} className="space-y-4">
        {topError && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{topError}</p>}
        <Field label="Name" error={errors.name || errors.slug} hint={brand?.products_count ? `Renaming changes it on all ${brand.products_count} products.` : undefined}>
          <input className={inputCls} value={form.name} onChange={set('name')} required maxLength={100} autoFocus placeholder="e.g. ASUS" />
        </Field>

        <Field label="Logo" error={errors.logo} hint="Square PNG or WEBP with a clear background looks best.">
          <div className="flex items-center gap-4">
            <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
              {uploading ? (
                <Loader2 className="animate-spin text-[#E55300]" />
              ) : form.logo ? (
                <img src={toImageUrl(form.logo)} alt="" className="h-full w-full object-contain p-1.5" />
              ) : (
                <ImagePlus className="text-slate-300" />
              )}
            </span>
            <div className="flex gap-2">
              <button type="button" className={btnGhost} onClick={() => fileRef.current?.click()} disabled={uploading}>
                {form.logo ? 'Replace' : 'Upload'}
              </button>
              {form.logo && (
                <button type="button" className={btnGhost} onClick={() => setForm((f) => ({ ...f, logo: '' }))} aria-label="Remove logo">
                  <X size={16} />
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) upload(file);
              }}
            />
          </div>
        </Field>

        <Field label="Sort order" error={errors.sort_order} hint="Lower numbers come first in lists.">
          <input type="number" min="0" className={inputCls} value={form.sort_order} onChange={set('sort_order')} />
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className={btnGhost} onClick={cancel}>Cancel</button>
          <button className={btnPrimary} disabled={busy || uploading}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {brand ? 'Save changes' : 'Create brand'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteBrand({ brand, onClose, onDone, onError }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await brandAdminApi.remove(brand.id);
      onDone();
    } catch (err) {
      onError(apiError(err)); // e.g. "Cannot delete a brand that still has products."
    }
  };

  return (
    <ConfirmDialog
      title="Delete brand"
      message={`Delete “${brand.name}”? Its logo is deleted too.`}
      busy={busy}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
