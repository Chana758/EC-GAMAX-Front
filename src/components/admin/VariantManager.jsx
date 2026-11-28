import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Loader2, X } from 'lucide-react';
import productAdminApi from '../../api/productAdminApi';
import { Modal, Field, ConfirmDialog, inputCls, btnPrimary, btnGhost, iconAction } from './AdminUI';
import { apiError, fieldErrors } from './adminHelpers';

const money = (n) => (n == null ? '—' : `$${Number(n).toFixed(2)}`);

// config object <-> [{ key, value }] rows
const toRows = (config) => {
  const rows = Object.entries(config || {}).map(([key, value]) => ({ key, value: String(value) }));
  return rows.length ? rows : [{ key: '', value: '' }];
};
const toConfig = (rows) =>
  Object.fromEntries(rows.filter((r) => r.key.trim()).map((r) => [r.key.trim(), r.value.trim()]));

export default function VariantManager({ product, onClose, onChanged, flash }) {
  const [variants, setVariants] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | variant
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  // `loading` until the answer for this product (or the latest reload) has arrived
  const [reload, setReload] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);
  const loadKey = `${product.id}|${reload}`;
  const loading = loadedKey !== loadKey;
  useEffect(() => {
    let alive = true;
    productAdminApi.variants(product.id)
      .then((list) => alive && setVariants(list))
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedKey(`${product.id}|${reload}`));
    return () => { alive = false; };
  }, [product.id, reload, flash]);

  // Ask the API again (after a save or a delete)
  const load = () => setReload((n) => n + 1);

  const saved = (msg) => { setEditing(null); flash(msg); load(); onChanged?.(); };

  const remove = async () => {
    setBusy(true);
    try {
      await productAdminApi.removeVariant(deleting.id);
      setDeleting(null); flash('Variant deleted'); load(); onChanged?.();
    } catch (err) {
      setDeleting(null);
      flash(apiError(err), 'error'); // e.g. "Cannot delete a variant that has been ordered. Hide it instead."
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Variants · ${product.name}`} onClose={onClose} width="max-w-3xl">
      {editing ? (
        <VariantForm
          productId={product.id}
          variant={editing === 'new' ? null : editing}
          onCancel={() => setEditing(null)}
          onSaved={saved}
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-500">Each variant has its own price, SKU and stock. Hidden variants are not shown in the store.</p>
            <button className={btnPrimary} onClick={() => setEditing('new')}><Plus size={16} /> Add variant</button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && (
                  <tr><td colSpan={5} className="py-10 text-center"><Loader2 className="mx-auto animate-spin text-[#E55300]" /></td></tr>
                )}
                {!loading && variants.length === 0 && (
                  <tr><td colSpan={5} className="py-10 text-center text-sm text-slate-400">No variants yet. A product needs at least one to be sold.</td></tr>
                )}
                {variants.map((v) => (
                  <tr key={v.id} className={v.is_active === false ? 'bg-slate-50/70 opacity-60' : ''}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">
                        {v.title}
                        {v.is_active === false && (
                          <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-slate-600">Hidden</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400">
                        {Object.entries(v.config || {}).map(([k, val]) => `${k}: ${val}`).join(' · ')}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-500">{v.sku || '—'}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-slate-800">{money(v.price)}</span>
                      {v.compare_price && (
                        <span className="ml-2 text-xs text-slate-400 line-through">{money(v.compare_price)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${v.in_stock ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                        {v.in_stock ? `${v.stock_quantity} in stock` : 'Out of stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button className={iconAction} aria-label="Edit variant" onClick={() => setEditing(v)}><Pencil size={16} /></button>
                        <button className={`${iconAction} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600`} aria-label="Delete variant" onClick={() => setDeleting(v)}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete variant"
          message={`Delete “${deleting.title}”? Variants that were already ordered can’t be deleted — edit them and untick “Visible in the store” instead.`}
          busy={busy}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </Modal>
  );
}

function VariantForm({ productId, variant, onCancel, onSaved }) {
  const [form, setForm] = useState({
    title: variant?.title ?? '',
    sku: variant?.sku ?? '',
    price: variant?.price ?? '',
    compare_price: variant?.compare_price ?? '',
    stock_quantity: variant?.stock_quantity ?? 0,
    is_active: variant?.is_active ?? true,
  });
  const [rows, setRows] = useState(toRows(variant?.config));
  const [errors, setErrors] = useState({});
  const [topError, setTopError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setRow = (i, key) => (e) =>
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, [key]: e.target.value } : r)));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setTopError('');

    const payload = {
      title: form.title.trim() || null,      // empty -> backend builds "Model · config values"
      sku: form.sku.trim() || null,
      price: Number(form.price),
      compare_price: form.compare_price === '' ? null : Number(form.compare_price),
      stock_quantity: Number(form.stock_quantity) || 0,
      config: toConfig(rows),
      is_active: form.is_active,
    };

    // Quick check before calling the API (the backend enforces the same rule)
    if (payload.compare_price !== null && payload.compare_price <= payload.price) {
      setErrors({ compare_price: 'Must be higher than the price.' });
      setBusy(false);
      return;
    }

    try {
      if (variant) await productAdminApi.updateVariant(variant.id, payload);
      else await productAdminApi.createVariant(productId, payload);
      onSaved(variant ? 'Variant updated' : 'Variant created');
    } catch (err) {
      setErrors(fieldErrors(err));
      setTopError(err?.response?.status === 422 ? '' : apiError(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h3 className="text-base font-bold text-slate-800">{variant ? 'Edit variant' : 'Add variant'}</h3>
      {topError && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{topError}</p>}

      <Field label="Title" error={errors.title} hint="Leave empty to build it from the product name and options.">
        <input className={inputCls} value={form.title} onChange={set('title')} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Price ($)" error={errors.price}>
          <input type="number" step="0.01" min="0" className={inputCls} value={form.price} onChange={set('price')} required />
        </Field>
        <Field label="Compare-at price ($)" error={errors.compare_price} hint="Must be higher than the price to show a discount.">
          <input type="number" step="0.01" min="0" className={inputCls} value={form.compare_price} onChange={set('compare_price')} />
        </Field>
        <Field label="SKU" error={errors.sku}>
          <input className={inputCls} value={form.sku} onChange={set('sku')} />
        </Field>
        <Field label="Stock quantity" error={errors.stock_quantity} hint="0 marks the variant out of stock.">
          <input type="number" min="0" className={inputCls} value={form.stock_quantity} onChange={set('stock_quantity')} />
        </Field>
      </div>

      {/* Options (config) */}
      <div>
        <p className="mb-1.5 text-sm font-semibold text-slate-700">Options</p>
        <div className="space-y-2">
          {rows.map((r, i) => (
            <div key={i} className="flex gap-2">
              <input className={inputCls} placeholder="Option (e.g. memory)" value={r.key} onChange={setRow(i, 'key')} />
              <input className={inputCls} placeholder="Value (e.g. 24GB)" value={r.value} onChange={setRow(i, 'value')} />
              <button
                type="button"
                className={iconAction}
                aria-label="Remove option"
                onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((_, idx) => idx !== i) : [{ key: '', value: '' }]))}
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
        {errors.config && <p className="mt-1 text-xs font-medium text-red-600">{errors.config}</p>}
        <button type="button" className="mt-2 text-sm font-bold text-[#E55300] hover:underline" onClick={() => setRows((rs) => [...rs, { key: '', value: '' }])}>
          Add option
        </button>
      </div>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
        <input
          type="checkbox"
          className="h-4 w-4 accent-[#E55300]"
          checked={form.is_active}
          onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
        />
        Visible in the store
        <span className="font-normal text-slate-400">(untick to hide a variant you no longer sell)</span>
      </label>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <button type="button" className={btnGhost} onClick={onCancel}>Back to variants</button>
        <button className={btnPrimary} disabled={busy}>
          {busy && <Loader2 size={16} className="animate-spin" />}
          {variant ? 'Save changes' : 'Create variant'}
        </button>
      </div>
    </form>
  );
}