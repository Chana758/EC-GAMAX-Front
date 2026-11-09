import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';
import api from '../../api/axiosClient';
import productAdminApi from '../../api/productAdminApi';
import productApi from '../../api/productApi';
import {
  Modal, Field, inputCls, btnPrimary, btnGhost, apiError, fieldErrors,
} from './AdminUI';

// Backend origin (http://localhost:8000) so "/storage/..." paths can be previewed
const ORIGIN = (() => {
  try { return new URL(api.defaults.baseURL).origin; } catch { return ''; }
})();

// Uploaded files ("/storage/...") live on the backend; seeder files ("/images/...")
// live in the frontend's public/ folder, so they must NOT get the backend origin.
export const toImageUrl = (path) => {
  if (!path) return null;
  if (/^https?:/.test(path)) return path;
  return path.startsWith('/storage/') ? `${ORIGIN}${path}` : path;
};

const MAX_GALLERY = 8;
const sameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

export default function ProductFormModal({ product, categories, onClose, onSaved }) {
  const initialGallery = (product?.images ?? []).map((img) => img.path);
  const [form, setForm] = useState({
    category_id: product?.category_id ?? '',
    brand: product?.brand ?? '',
    series: product?.series ?? '',
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    description: product?.description ?? '',
    image: product?.image ?? '',
    images: initialGallery,
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
  });
  const [brandOptions, setBrandOptions] = useState([]);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const galleryRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [topError, setTopError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Existing brand names for the Brand field suggestions ("Apple", "ASUS"...)
  useEffect(() => {
    let alive = true;
    productApi.brands().then((names) => alive && setBrandOptions(names ?? [])).catch(() => {});
    return () => { alive = false; };
  }, []);

  const pickGallery = async (e) => {
    const files = Array.from(e.target.files ?? []).slice(0, MAX_GALLERY - form.images.length);
    e.target.value = '';
    if (files.length === 0) return;

    setGalleryUploading(true);
    setErrors((prev) => ({ ...prev, images: undefined }));
    try {
      for (const file of files) {
        const { path } = await productAdminApi.uploadImage(file, 'products');
        setForm((f) => ({ ...f, images: [...f.images, path] }));
      }
    } catch (err) {
      setErrors((prev) => ({ ...prev, images: apiError(err, 'Upload failed. Use JPG, PNG or WEBP under 2 MB.') }));
    } finally {
      setGalleryUploading(false);
    }
  };

  const removeGalleryImage = (path) =>
    setForm((f) => ({ ...f, images: f.images.filter((p) => p !== path) }));

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    setErrors((prev) => ({ ...prev, image: undefined }));
    try {
      const { path } = await productAdminApi.uploadImage(file, 'products');
      setForm((f) => ({ ...f, image: path }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: apiError(err, 'Upload failed. Use JPG, PNG or WEBP under 2 MB.') }));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setTopError('');

    const payload = {
      category_id: Number(form.category_id),
      series: form.series.trim(),
      brand: form.brand.trim() || null,
      name: form.name.trim(),
      description: form.description.trim() || null,
      is_active: form.is_active,
      is_featured: form.is_featured,
    };
    // Seeded products keep a "/images/..." path that the backend's image rule rejects,
    // so only send the image when it was changed (or when creating).
    if (!product || form.image !== (product.image ?? '')) payload.image = form.image || null;
    // Sending "images" replaces the whole gallery, so only send it when it changed
    if (!sameList(form.images, initialGallery)) payload.images = form.images;
    // slug: empty on create -> backend generates it; empty on update -> keep the current one
    if (form.slug.trim()) payload.slug = form.slug.trim();

    try {
      if (product) await productAdminApi.update(product.id, payload);
      else await productAdminApi.create(payload);
      onSaved(product ? 'Product updated' : 'Product created');
    } catch (err) {
      setErrors(fieldErrors(err));
      setTopError(err?.response?.status === 422 ? '' : apiError(err));
      setBusy(false);
    }
  };

  const preview = toImageUrl(form.image);
  const galleryError = errors.images
    ?? Object.entries(errors).find(([key, msg]) => key.startsWith('images.') && msg)?.[1];

  return (
    <Modal title={product ? 'Edit product' : 'Add product'} onClose={onClose} width="max-w-2xl">
      <form onSubmit={submit} className="space-y-5">
        {topError && <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">{topError}</p>}

        {/* Image */}
        <Field label="Image" error={errors.image} hint="JPG, PNG or WEBP, max 2 MB.">
          <div className="flex items-center gap-4">
            <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
              {uploading ? (
                <Loader2 className="animate-spin text-[#E55300]" />
              ) : preview ? (
                <img src={preview} alt="" className="h-full w-full object-contain" />
              ) : (
                <ImagePlus className="text-slate-300" />
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" className={btnGhost} onClick={() => fileRef.current?.click()} disabled={uploading}>
                {form.image ? 'Replace image' : 'Upload image'}
              </button>
              {form.image && (
                <button type="button" className={btnGhost} onClick={() => setForm((f) => ({ ...f, image: '' }))} aria-label="Remove image">
                  <X size={16} />
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pickImage} />
          </div>
        </Field>

        {/* Gallery */}
        <Field
          label={`Gallery (${form.images.length}/${MAX_GALLERY})`}
          error={galleryError}
          hint="Extra photos on the product page, after the cover image. Select several files at once."
        >
          <div className="flex flex-wrap gap-3">
            {form.images.map((path) => (
              <div key={path} className="relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img src={toImageUrl(path)} alt="" className="h-full w-full object-contain" />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(path)}
                  className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/90 text-slate-600 shadow hover:text-red-600"
                  aria-label="Remove photo"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {form.images.length < MAX_GALLERY && (
              <button
                type="button"
                onClick={() => galleryRef.current?.click()}
                disabled={galleryUploading}
                className="grid h-20 w-20 place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:border-[#E55300] hover:text-[#E55300]"
                aria-label="Add photos"
              >
                {galleryUploading ? <Loader2 className="animate-spin text-[#E55300]" /> : <ImagePlus />}
              </button>
            )}
          </div>
          <input ref={galleryRef} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={pickGallery} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" error={errors.category_id}>
            <select className={inputCls} value={form.category_id} onChange={set('category_id')} required>
              <option value="" disabled>Select a category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Brand" error={errors.brand}>
            <input
              className={inputCls}
              value={form.brand}
              onChange={set('brand')}
              placeholder="e.g. Apple, ASUS"
              list="brand-options"
              autoComplete="off"
            />
            <datalist id="brand-options">
              {brandOptions.map((name) => <option key={name} value={name} />)}
            </datalist>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" error={errors.name}>
            <input className={inputCls} value={form.name} onChange={set('name')} required />
          </Field>
          <Field label="Series" error={errors.series} hint="Groups models, e.g. GeForce RTX 4090.">
            <input className={inputCls} value={form.series} onChange={set('series')} required />
          </Field>
        </div>

        <Field label="Slug" error={errors.slug} hint={product ? 'Changing the slug changes the product URL.' : 'Leave empty to generate it from the name.'}>
          <input className={inputCls} value={form.slug} onChange={set('slug')} />
        </Field>

        <Field label="Description" error={errors.description}>
          <textarea rows={4} className={inputCls} value={form.description} onChange={set('description')} />
        </Field>

        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#E55300]"
            checked={form.is_active}
            onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
          />
          Visible in the store
        </label>

        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#E55300]"
            checked={form.is_featured}
            onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
          />
          Featured (shown in Best Sellers on the home page)
        </label>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button className={btnPrimary} disabled={busy || uploading || galleryUploading}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {product ? 'Save changes' : 'Create product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}