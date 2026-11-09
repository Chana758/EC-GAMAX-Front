import { useCallback, useEffect, useRef, useState } from 'react';
import { X, Loader2, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

// ====== STYLES (match AdminHeader: orange #E55300 + slate) ======
export const inputCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-[#E55300] focus:bg-white focus:ring-2 focus:ring-[#E55300]/20';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-[#E55300] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#cc4a00] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60';

export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-all hover:border-[#E55300] hover:text-[#E55300] disabled:opacity-60';

export const iconAction =
  'grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-all hover:border-[#E55300] hover:bg-orange-50 hover:text-[#E55300]';

// ====== LARAVEL ERROR HELPERS ======
export function apiError(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.errors) return Object.values(data.errors).flat().join(' ');
  return data?.message || fallback;
}

// { field: 'first message' } from a 422 response
export function fieldErrors(err) {
  const errors = err?.response?.data?.errors || {};
  return Object.fromEntries(Object.entries(errors).map(([key, msgs]) => [key, msgs[0]]));
}

// ====== SMALL COMPONENTS ======
export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export function Modal({ title, onClose, children, width = 'max-w-lg' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-3xl bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Delete', busy, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose} width="max-w-md">
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className={btnGhost} onClick={onClose} disabled={busy}>Cancel</button>
        <button
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
      <span>Page {meta.current_page} of {meta.last_page} · {meta.total} total</span>
      <div className="flex gap-2">
        <button className={iconAction} disabled={meta.current_page <= 1} onClick={() => onPage(meta.current_page - 1)} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        <button className={iconAction} disabled={meta.current_page >= meta.last_page} onClick={() => onPage(meta.current_page + 1)} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

export function EmptyRow({ colSpan, loading, text }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-14 text-center text-sm text-slate-400">
        {loading ? <Loader2 className="mx-auto animate-spin text-[#E55300]" /> : text}
      </td>
    </tr>
  );
}

// ====== FLASH MESSAGE (tiny toast) ======
export function useFlash() {
  const [flash, setFlash] = useState(null);
  const timer = useRef();

  const show = useCallback((message, type = 'success') => {
    clearTimeout(timer.current);
    setFlash({ message, type });
    timer.current = setTimeout(() => setFlash(null), 3500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const node = flash && (
    <div
      role="status"
      className={`fixed right-6 top-24 z-50 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
        flash.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
      }`}
    >
      {flash.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      {flash.message}
    </div>
  );

  return [node, show];
}

// debounce a value (used for search boxes)
export function useDebounced(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}