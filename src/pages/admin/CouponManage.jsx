import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Loader2, Eye, EyeOff, Ticket, Copy, Check, Shuffle, CalendarClock, Users } from 'lucide-react';
import couponAdminApi from '../../api/couponAdminApi';
import { Modal, ConfirmDialog, Field, inputCls, btnPrimary, btnGhost, iconAction } from '../../components/admin/AdminUI';
import { apiError, fieldErrors } from '../../components/admin/adminHelpers';
import useFlash from '../../hooks/useFlash';
import { formatCurrency } from '../../../utils/formatCurrency';

// Promo codes customers type at checkout. The server checks every rule and works out the money.

const STATUS = {
  active:    { label: 'Active',    cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  scheduled: { label: 'Scheduled', cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
  expired:   { label: 'Expired',   cls: 'bg-slate-100 text-slate-500 ring-slate-200' },
  used_up:   { label: 'Used up',   cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  off:       { label: 'Off',       cls: 'bg-slate-100 text-slate-500 ring-slate-200' },
};

const EMPTY = {
  code: '', description: '', type: 'percent', value: '', max_discount: '', min_subtotal: '',
  free_shipping: false, starts_at: '', ends_at: '', usage_limit: '', per_customer_limit: '1', is_active: true,
  show_on_home: false,
};

const smallAction = `${iconAction} disabled:cursor-not-allowed disabled:opacity-40`;

// ISO -> "2026-12-01T09:00" in the admin's own time (for <input type="datetime-local">), and back
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null);

const when = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const schedule = (c) => {
  if (c.starts_at && c.ends_at) return `${when(c.starts_at)} – ${when(c.ends_at)}`;
  if (c.starts_at) return `From ${when(c.starts_at)}`;
  if (c.ends_at) return `Until ${when(c.ends_at)}`;
  return 'No end date';
};

// 8 characters without look-alikes (no 0/O, 1/I)
const randomCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};

// What the customer gets, worked out from the form (the server says the same in "label")
const previewLabel = (f) => {
  const parts = [];
  const value = Number(f.value) || 0;
  if (value > 0) {
    parts.push(
      f.type === 'percent'
        ? `${value}% off the items${Number(f.max_discount) > 0 ? ` (up to ${formatCurrency(f.max_discount)})` : ''}`
        : `${formatCurrency(value)} off the items`
    );
  }
  if (f.free_shipping) parts.push('free delivery');
  return parts.length ? parts.join(' + ') : 'nothing yet';
};

export default function CouponManage({ startWithForm = false }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(startWithForm ? 'new' : null); // null | 'new' | coupon
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [copied, setCopied] = useState(null);
  const [flashNode, flash] = useFlash();

  // `loading` until the answer for the latest reload has arrived (same pattern as BannerManage)
  const [reload, setReload] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);
  const loading = loadedKey !== reload;
  useEffect(() => {
    let alive = true;
    couponAdminApi.list()
      .then((items) => alive && setRows(items))
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedKey(reload));
    return () => { alive = false; };
  }, [reload, flash]);

  const load = () => setReload((n) => n + 1);

  const closeForm = () => {
    setEditing(null);
    if (startWithForm) navigate('/admin/coupons', { replace: true });
  };

  const toggle = async (coupon) => {
    setBusyId(coupon.id);
    try {
      const saved = await couponAdminApi.update(coupon.id, { is_active: !coupon.is_active });
      setRows((list) => list.map((c) => (c.id === saved.id ? saved : c)));
      flash(saved.is_active ? `${saved.code} is on` : `${saved.code} is off: customers can't use it`);
    } catch (err) {
      flash(apiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // clipboard blocked: the code is on screen
    }
  };

  return (
    <div className="space-y-6">
      {flashNode}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Coupons</h1>
          <p className="text-sm text-slate-500">Promo codes customers type at checkout. Cancelled orders give their use back.</p>
        </div>
        <button className={btnPrimary} onClick={() => setEditing('new')}>
          <Plus size={18} /> Add coupon
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">
            {loading ? <Loader2 className="mx-auto animate-spin text-[#E55300]" /> : 'No coupons yet.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((c) => {
              const status = STATUS[c.status] ?? STATUS.off;
              return (
                <li key={c.id} className="flex flex-col gap-4 p-4 hover:bg-slate-50/60 lg:flex-row lg:items-center">
                  <div className="flex min-w-0 flex-1 items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-50 text-violet-600">
                      <Ticket size={20} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => copy(c.code)}
                          title="Copy the code"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-white hover:bg-[#E55300]"
                        >
                          {c.code} {copied === c.code ? <Check size={13} /> : <Copy size={13} className="opacity-60" />}
                        </button>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${status.cls}`}>{status.label}</span>
                      </div>
                      <p className="mt-1.5 font-bold text-slate-800">{c.label}</p>
                      {c.description && <p className="truncate text-sm text-slate-500">{c.description}</p>}
                      <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Users size={12} /> {c.uses} used{c.usage_limit ? ` of ${c.usage_limit}` : ''}
                          {c.per_customer_limit ? ` · ${c.per_customer_limit} per customer` : ''}
                        </span>
                        {c.min_subtotal > 0 && <span>Min. items {formatCurrency(c.min_subtotal)}</span>}
                        <span className="inline-flex items-center gap-1"><CalendarClock size={12} /> {schedule(c)}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 lg:justify-end">
                    <button
                      className={smallAction}
                      aria-label={c.is_active ? `Turn ${c.code} off` : `Turn ${c.code} on`}
                      title={c.is_active ? 'Turn off' : 'Turn on'}
                      disabled={busyId !== null}
                      onClick={() => toggle(c)}
                    >
                      {busyId === c.id ? <Loader2 size={16} className="animate-spin" /> : c.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button className={smallAction} aria-label={`Edit ${c.code}`} onClick={() => setEditing(c)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      className={`${smallAction} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600`}
                      aria-label={`Delete ${c.code}`}
                      onClick={() => setDeleting(c)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {editing && (
        <CouponForm
          coupon={editing === 'new' ? null : editing}
          onClose={closeForm}
          onSaved={(msg) => { closeForm(); flash(msg); load(); }}
        />
      )}

      {deleting && (
        <DeleteCoupon
          coupon={deleting}
          onClose={() => setDeleting(null)}
          onDone={() => { setDeleting(null); flash('Coupon deleted'); load(); }}
          onError={(msg) => { setDeleting(null); flash(msg, 'error'); }}
        />
      )}
    </div>
  );
}

function CouponForm({ coupon, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    coupon
      ? {
          code: coupon.code,
          description: coupon.description ?? '',
          type: coupon.type,
          value: String(coupon.value),
          max_discount: coupon.max_discount != null ? String(coupon.max_discount) : '',
          min_subtotal: coupon.min_subtotal != null ? String(coupon.min_subtotal) : '',
          free_shipping: coupon.free_shipping,
          starts_at: toLocalInput(coupon.starts_at),
          ends_at: toLocalInput(coupon.ends_at),
          usage_limit: coupon.usage_limit != null ? String(coupon.usage_limit) : '',
          per_customer_limit: coupon.per_customer_limit != null ? String(coupon.per_customer_limit) : '',
          is_active: coupon.is_active,
          show_on_home: Boolean(coupon.show_on_home),
        }
      : { ...EMPTY, code: randomCode() }
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [topError, setTopError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const percent = form.type === 'percent';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setTopError('');
    const num = (v) => (v === '' ? null : Number(v));
    const payload = {
      code: form.code.trim().toUpperCase(),
      description: form.description.trim() || null,
      type: form.type,
      value: Number(form.value) || 0,
      max_discount: percent ? num(form.max_discount) : null,
      min_subtotal: num(form.min_subtotal),
      free_shipping: form.free_shipping,
      starts_at: fromLocalInput(form.starts_at),
      ends_at: fromLocalInput(form.ends_at),
      usage_limit: num(form.usage_limit),
      per_customer_limit: num(form.per_customer_limit),
      is_active: form.is_active,
      show_on_home: form.show_on_home,
    };
    try {
      if (coupon) await couponAdminApi.update(coupon.id, payload);
      else await couponAdminApi.create(payload);
      onSaved(coupon ? 'Coupon updated' : `Coupon ${payload.code} created`);
    } catch (err) {
      setErrors(fieldErrors(err));
      setTopError(err?.response?.status === 422 ? '' : apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={coupon ? `Edit ${coupon.code}` : 'Add coupon'} onClose={onClose} width="max-w-2xl">
      <form onSubmit={submit} className="space-y-5">
        {topError && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{topError}</p>}

        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <Field label="Code" error={errors.code} hint="Letters, numbers, - and _. Customers can type it in small letters too.">
            <input
              className={`${inputCls} font-mono uppercase tracking-wider`}
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase().replace(/\s+/g, '') }))}
              maxLength={32}
              required
              autoFocus
            />
          </Field>
          <button type="button" className={`${btnGhost} sm:mb-[22px]`} onClick={() => setForm((f) => ({ ...f, code: randomCode() }))}>
            <Shuffle size={16} /> Random
          </button>
        </div>

        <Field label="Note for staff (optional)" error={errors.description}>
          <input className={inputCls} value={form.description} onChange={set('description')} maxLength={255} placeholder="e.g. Facebook post, 1 Dec" />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">Discount</span>
            <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 text-sm font-semibold">
              {[['percent', '% off'], ['fixed', '$ off']].map(([type, label]) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type }))}
                  className={`flex-1 rounded-lg px-3 py-1.5 transition ${form.type === type ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <Field label={percent ? 'Percent off the items' : 'Dollars off the items'} error={errors.value} hint="0 = free delivery only.">
            <input type="number" min="0" max={percent ? 100 : undefined} step="0.01" className={inputCls} value={form.value} onChange={set('value')} required />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {percent && (
            <Field label="At most ($, optional)" error={errors.max_discount} hint="e.g. 10% off, but never more than $50.">
              <input type="number" min="0" step="0.01" className={inputCls} value={form.max_discount} onChange={set('max_discount')} />
            </Field>
          )}
          <Field label="Minimum items total ($, optional)" error={errors.min_subtotal}>
            <input type="number" min="0" step="0.01" className={inputCls} value={form.min_subtotal} onChange={set('min_subtotal')} />
          </Field>
        </div>

        <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#E55300]"
            checked={form.free_shipping}
            onChange={(e) => setForm((f) => ({ ...f, free_shipping: e.target.checked }))}
          />
          Free delivery too
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Uses in total (optional)" error={errors.usage_limit} hint="Empty = no limit.">
            <input type="number" min="1" step="1" className={inputCls} value={form.usage_limit} onChange={set('usage_limit')} />
          </Field>
          <Field label="Uses per customer (optional)" error={errors.per_customer_limit} hint="Empty = no limit.">
            <input type="number" min="1" step="1" className={inputCls} value={form.per_customer_limit} onChange={set('per_customer_limit')} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Starts" error={errors.starts_at} hint="Empty = right away.">
            <input type="datetime-local" className={inputCls} value={form.starts_at} onChange={set('starts_at')} />
          </Field>
          <Field label="Ends" error={errors.ends_at} hint="Empty = no end.">
            <input type="datetime-local" className={inputCls} value={form.ends_at} onChange={set('ends_at')} />
          </Field>
        </div>

        <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#E55300]"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
          />
          On (customers can use it)
        </label>

        <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#E55300]"
            checked={form.show_on_home}
            onChange={(e) => setForm((f) => ({ ...f, show_on_home: e.target.checked }))}
          />
          Show on the home page bar
        </label>

        <p className="rounded-2xl bg-violet-50 px-4 py-3 text-sm text-violet-900">
          Customers with <b className="font-mono">{form.code || '…'}</b> get <b>{previewLabel(form)}</b>
          {Number(form.min_subtotal) > 0 && <> on orders of {formatCurrency(form.min_subtotal)} or more</>}.
        </p>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button className={btnPrimary} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {coupon ? 'Save changes' : 'Create coupon'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteCoupon({ coupon, onClose, onDone, onError }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await couponAdminApi.remove(coupon.id);
      onDone();
    } catch (err) {
      onError(apiError(err)); // used on orders: "Turn it off instead."
    }
  };

  return (
    <ConfirmDialog
      title="Delete coupon"
      message={
        coupon.uses > 0
          ? `${coupon.code} was used on orders, so it can't be deleted. Turn it off instead.`
          : `Delete ${coupon.code}? Customers won't be able to use it.`
      }
      busy={busy}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}