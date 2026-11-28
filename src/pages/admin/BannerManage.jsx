import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Pencil, Trash2, Loader2, ArrowUp, ArrowDown, Eye, EyeOff,
  ImagePlus, X, Smartphone, Monitor, CalendarClock, Link2,
} from 'lucide-react';
import bannerAdminApi from '../../api/bannerAdminApi';
import { Modal, ConfirmDialog, Field, inputCls, btnPrimary, btnGhost, iconAction } from '../../components/admin/AdminUI';
import { apiError, fieldErrors, toImageUrl } from '../../components/admin/adminHelpers';
import BannerContent from '../../components/home/BannerContent';
import useFlash from '../../hooks/useFlash';

// Home page slides. The list order is the order on the home page.

const MAX_VISIBLE = 5; // same as Banner::MAX_VISIBLE in the API

const STATUS = {
  live:      { label: 'Live',      cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  scheduled: { label: 'Scheduled', cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
  ended:     { label: 'Ended',     cls: 'bg-slate-100 text-slate-500 ring-slate-200' },
  hidden:    { label: 'Hidden',    cls: 'bg-slate-100 text-slate-500 ring-slate-200' },
};

const EMPTY = {
  title: '', badge: '', subtitle: '', button_text: '', link: '',
  image: '', mobile_image: '', is_active: true, starts_at: '', ends_at: '',
};

const smallAction = `${iconAction} disabled:cursor-not-allowed disabled:opacity-40`;

// "Build your *dream* PC" -> "Build your dream PC"
const plainTitle = (title = '') => title.replace(/\*/g, '');

// ISO from the API -> "2026-12-01T09:00" in the admin's own time (for <input type="datetime-local">)
const toLocalInput = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
// and back: local time -> ISO with the offset, so the API saves the right moment
const fromLocalInput = (value) => (value ? new Date(value).toISOString() : null);

const when = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const schedule = (b) => {
  if (b.starts_at && b.ends_at) return `${when(b.starts_at)} – ${when(b.ends_at)}`;
  if (b.starts_at) return `From ${when(b.starts_at)}`;
  if (b.ends_at) return `Until ${when(b.ends_at)}`;
  return 'Always';
};

export default function BannerManage({ startWithForm = false }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(startWithForm ? 'new' : null); // null | 'new' | banner
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null); // banner being moved or shown/hidden
  const [flashNode, flash] = useFlash();

  // `loading` until the answer for the latest reload has arrived (same pattern as CategoryManage)
  const [reload, setReload] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);
  const loading = loadedKey !== reload;
  useEffect(() => {
    let alive = true;
    bannerAdminApi.list()
      .then((items) => alive && setRows(items))
      .catch((err) => alive && flash(apiError(err), 'error'))
      .finally(() => alive && setLoadedKey(reload));
    return () => { alive = false; };
  }, [reload, flash]);

  const load = () => setReload((n) => n + 1);

  // The home page shows the first MAX_VISIBLE live banners; mark the others
  const shownIds = useMemo(
    () => new Set(rows.filter((b) => b.status === 'live').slice(0, MAX_VISIBLE).map((b) => b.id)),
    [rows],
  );

  const closeForm = () => {
    setEditing(null);
    if (startWithForm) navigate('/admin/banners', { replace: true });
  };

  const move = async (index, step) => {
    const target = index + step;
    if (target < 0 || target >= rows.length) return;

    const reordered = [...rows];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setRows(reordered); // move it on screen right away
    setBusyId(rows[index].id);
    try {
      setRows(await bannerAdminApi.reorder(reordered.map((b) => b.id)));
    } catch (err) {
      flash(apiError(err), 'error');
      load(); // show what the server really has
    } finally {
      setBusyId(null);
    }
  };

  const toggle = async (banner) => {
    setBusyId(banner.id);
    try {
      const saved = await bannerAdminApi.update(banner.id, { is_active: !banner.is_active });
      setRows((list) => list.map((b) => (b.id === saved.id ? saved : b)));
      flash(saved.is_active ? 'Banner is visible again' : 'Banner hidden from the home page');
    } catch (err) {
      flash(apiError(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {flashNode}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Banners</h1>
          <p className="text-sm text-slate-500">
            Slides at the top of the home page, in this order. Up to {MAX_VISIBLE} live banners are shown.
          </p>
        </div>
        <button className={btnPrimary} onClick={() => setEditing('new')}>
          <Plus size={18} /> Add banner
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center text-sm text-slate-400">
            {loading
              ? <Loader2 className="mx-auto animate-spin text-[#E55300]" />
              : 'No banners yet. The home page shows the built-in slides until you add one.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((b, i) => {
              const status = STATUS[b.status] ?? STATUS.hidden;
              const overLimit = b.status === 'live' && !shownIds.has(b.id);
              const title = plainTitle(b.title);
              return (
                <li key={b.id} className="flex flex-col gap-4 p-4 hover:bg-slate-50/60 lg:flex-row lg:items-center">
                  <div className="flex items-center gap-3">
                    <span className="w-5 shrink-0 text-center text-sm font-black text-slate-300">{i + 1}</span>
                    <div className="relative aspect-[12/5] w-full shrink-0 overflow-hidden rounded-2xl bg-slate-900 sm:w-60">
                      <img src={toImageUrl(b.image)} alt="" className="h-full w-full object-cover" />
                      {b.mobile_image && (
                        <span title="Has a phone picture" className="absolute bottom-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-lg bg-black/60 text-white">
                          <Smartphone size={12} />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${status.cls}`}>{status.label}</span>
                      {overLimit && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 ring-1 ring-amber-200">
                          Not shown: only {MAX_VISIBLE} at a time
                        </span>
                      )}
                      {b.badge && <span className="text-[11px] font-bold uppercase tracking-wider text-[#E55300]">{b.badge}</span>}
                    </div>
                    <p className="mt-1.5 truncate font-bold text-slate-800">{title}</p>
                    {b.subtitle && <p className="truncate text-sm text-slate-500">{b.subtitle}</p>}
                    <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1"><Link2 size={12} /> {b.link || 'No link'}</span>
                      <span className="inline-flex items-center gap-1"><CalendarClock size={12} /> {schedule(b)}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 lg:justify-end">
                    <button className={smallAction} aria-label={`Move ${title} up`} disabled={i === 0 || busyId !== null} onClick={() => move(i, -1)}>
                      <ArrowUp size={16} />
                    </button>
                    <button className={smallAction} aria-label={`Move ${title} down`} disabled={i === rows.length - 1 || busyId !== null} onClick={() => move(i, 1)}>
                      <ArrowDown size={16} />
                    </button>
                    <button
                      className={smallAction}
                      aria-label={b.is_active ? `Hide ${title}` : `Show ${title}`}
                      title={b.is_active ? 'Hide from the home page' : 'Show on the home page'}
                      disabled={busyId !== null}
                      onClick={() => toggle(b)}
                    >
                      {busyId === b.id ? <Loader2 size={16} className="animate-spin" /> : b.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button className={smallAction} aria-label={`Edit ${title}`} onClick={() => setEditing(b)}>
                      <Pencil size={16} />
                    </button>
                    <button className={`${smallAction} hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600`} aria-label={`Delete ${title}`} onClick={() => setDeleting(b)}>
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
        <BannerForm
          banner={editing === 'new' ? null : editing}
          onClose={closeForm}
          onSaved={(msg) => { closeForm(); flash(msg); load(); }}
        />
      )}

      {deleting && (
        <DeleteBanner
          banner={deleting}
          onClose={() => setDeleting(null)}
          onDone={() => { setDeleting(null); flash('Banner deleted'); load(); }}
          onError={(msg) => { setDeleting(null); flash(msg, 'error'); }}
        />
      )}
    </div>
  );
}

function BannerForm({ banner, onClose, onSaved }) {
  const [form, setForm] = useState(banner ? {
    title: banner.title,
    badge: banner.badge ?? '',
    subtitle: banner.subtitle ?? '',
    button_text: banner.button_text ?? '',
    link: banner.link ?? '',
    image: banner.image,
    mobile_image: banner.mobile_image ?? '',
    is_active: banner.is_active,
    starts_at: toLocalInput(banner.starts_at),
    ends_at: toLocalInput(banner.ends_at),
  } : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(null); // 'image' | 'mobile_image' | null
  const [topError, setTopError] = useState('');
  const [phonePreview, setPhonePreview] = useState(false);
  // Pictures uploaded while this form is open: the unused ones are removed again
  const uploaded = useRef([]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const removeUnused = (keep) => {
    uploaded.current
      .filter((path) => !keep.includes(path))
      .forEach((path) => bannerAdminApi.deleteImage(path).catch(() => {}));
    uploaded.current = [];
  };

  const cancel = () => {
    removeUnused([]);
    onClose();
  };

  const upload = async (field, file) => {
    setUploading(field);
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    try {
      const { path } = await bannerAdminApi.uploadImage(file);
      uploaded.current.push(path);
      setForm((f) => ({ ...f, [field]: path }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, [field]: apiError(err, 'Upload failed. Use JPG, PNG or WEBP under 2 MB.') }));
    } finally {
      setUploading(null);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.image) {
      setErrors({ image: 'Upload the desktop picture.' });
      return;
    }
    setBusy(true); setErrors({}); setTopError('');

    const text = (value) => value.trim() || null;
    const payload = {
      title: form.title.trim(),
      badge: text(form.badge),
      subtitle: text(form.subtitle),
      button_text: text(form.button_text),
      link: text(form.link),
      image: form.image,
      mobile_image: form.mobile_image || null,
      is_active: form.is_active,
      starts_at: fromLocalInput(form.starts_at),
      ends_at: fromLocalInput(form.ends_at),
    };

    try {
      if (banner) await bannerAdminApi.update(banner.id, payload);
      else await bannerAdminApi.create(payload);
      removeUnused([form.image, form.mobile_image]);
      onSaved(banner ? 'Banner updated' : 'Banner created');
    } catch (err) {
      setErrors(fieldErrors(err));
      setTopError(err?.response?.status === 422 ? '' : apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={banner ? 'Edit banner' : 'Add banner'} onClose={cancel} width="max-w-3xl">
      <form onSubmit={submit} className="space-y-5">
        {topError && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{topError}</p>}

        {/* Live preview: the same component the home page uses */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Preview</span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              {[[false, Monitor, 'Desktop'], [true, Smartphone, 'Phone']].map(([phone, Icon, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setPhonePreview(phone)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition ${
                    phonePreview === phone ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Icon size={14} /> {label}
                </button>
              ))}
            </div>
          </div>
          <BannerPreview form={form} phone={phonePreview} />
        </div>

        <Field label="Title" error={errors.title} hint="Put *stars* around a word to show it in orange, e.g. Build your *dream* PC.">
          <input className={inputCls} value={form.title} onChange={set('title')} maxLength={120} required autoFocus />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Badge" error={errors.badge} hint="Small label above the title (optional).">
            <input className={inputCls} value={form.badge} onChange={set('badge')} maxLength={40} placeholder="e.g. New arrival" />
          </Field>
          <Field label="Button text" error={errors.button_text} hint='Empty = "Shop now" when there is a link.'>
            <input className={inputCls} value={form.button_text} onChange={set('button_text')} maxLength={30} placeholder="e.g. Shop now" />
          </Field>
        </div>

        <Field label="Subtitle" error={errors.subtitle}>
          <input className={inputCls} value={form.subtitle} onChange={set('subtitle')} maxLength={255} placeholder="One short sentence" />
        </Field>

        <Field label="Link" error={errors.link} hint="A page of this shop, e.g. /category/graphic-cards, /deals or /build-pc.">
          <input className={inputCls} value={form.link} onChange={set('link')} placeholder="/category/..." />
        </Field>

        <ImageInput
          label="Desktop picture"
          hint="1920 × 800 px (3840 × 1600 looks sharpest on Retina screens). Keep the left side plain: the text goes there."
          value={form.image}
          error={errors.image}
          uploading={uploading === 'image'}
          onPick={(file) => upload('image', file)}
        />
        <ImageInput
          label="Phone picture (optional)"
          hint="900 × 1200 px or 1350 × 1800, products in the top half. Without it, phones get the desktop picture."
          value={form.mobile_image}
          error={errors.mobile_image}
          uploading={uploading === 'mobile_image'}
          onPick={(file) => upload('mobile_image', file)}
          onClear={() => setForm((f) => ({ ...f, mobile_image: '' }))}
          tall
        />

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
          Show on the home page
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className={btnGhost} onClick={cancel}>Cancel</button>
          <button className={btnPrimary} disabled={busy || uploading !== null}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {banner ? 'Save changes' : 'Create banner'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function BannerPreview({ form, phone }) {
  const src = toImageUrl(phone ? form.mobile_image || form.image : form.image);
  const sample = { ...form, title: form.title.trim() || 'Your *title* here' };

  return (
    <div className={`relative mx-auto overflow-hidden rounded-2xl bg-[#05070F] ${phone ? 'aspect-[3/4] w-60' : 'aspect-[12/5] w-full'}`}>
      {src ? (
        <img src={src} alt="" className={`absolute inset-0 h-full w-full object-cover ${phone ? 'object-[70%_center]' : 'object-right'}`} />
      ) : (
        <div className="absolute inset-0 grid place-items-center text-slate-600"><ImagePlus /></div>
      )}
      <div
        className={`absolute inset-0 ${
          phone
            ? 'bg-gradient-to-t from-[#05070F] from-10% via-[#05070F]/70 via-40% to-transparent to-70%'
            : 'bg-gradient-to-r from-[#05070F]/95 via-[#05070F]/55 via-40% to-transparent to-70%'
        }`}
      />
      <div className={`relative flex h-full ${phone ? 'items-end p-4 pb-6' : 'items-center px-6'}`}>
        <BannerContent banner={sample} compact headingLevel="p" />
      </div>
    </div>
  );
}

function ImageInput({ label, hint, value, error, uploading, onPick, onClear, tall = false }) {
  const fileRef = useRef(null);
  const src = toImageUrl(value);

  return (
    <Field label={label} error={error} hint={hint}>
      <div className="flex items-center gap-4">
        <div className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 ${tall ? 'h-24 w-[72px]' : 'h-24 w-[230px]'}`}>
          {uploading ? (
            <Loader2 className="animate-spin text-[#E55300]" />
          ) : src ? (
            <img src={src} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="text-slate-300" />
          )}
        </div>
        <div className="flex gap-2">
          <button type="button" className={btnGhost} onClick={() => fileRef.current?.click()} disabled={uploading}>
            {value ? 'Replace' : 'Upload'}
          </button>
          {value && onClear && (
            <button type="button" className={btnGhost} onClick={onClear} aria-label={`Remove ${label.toLowerCase()}`}>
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
            if (file) onPick(file);
          }}
        />
      </div>
    </Field>
  );
}

function DeleteBanner({ banner, onClose, onDone, onError }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await bannerAdminApi.remove(banner.id);
      onDone();
    } catch (err) {
      onError(apiError(err)); // e.g. staff: "This action is unauthorized."
    }
  };

  return (
    <ConfirmDialog
      title="Delete banner"
      message={`Delete “${plainTitle(banner.title)}”? Its uploaded pictures are deleted too.`}
      busy={busy}
      onConfirm={confirm}
      onClose={onClose}
    />
  );
}
