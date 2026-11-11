import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, ShoppingBag, Package, ArrowRight, ImageOff } from 'lucide-react';
import orderAdminApi from '../../api/orderAdminApi';
import productAdminApi from '../../api/productAdminApi';
import useDropdown from '../../hooks/usedropdown';
import { useDebounced } from '../admin/AdminUI';
import { toImageUrl } from '../admin/ProductFormModal';
import { StageBadge } from '../admin/OrderBits';
import { formatCurrency } from '../../../utils/formatCurrency';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);

// Header search: orders (number, customer name, phone) and products (name).
// ⌘K / Ctrl+K to focus, ↑ ↓ to move, Enter to open.
export default function AdminSearch() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const { open, setOpen, ref } = useDropdown();
  const [text, setText] = useState('');
  const term = useDebounced(text.trim(), 300);
  const [found, setFound] = useState({ term: '', orders: [], products: [] });
  const [active, setActive] = useState(0);
  const searching = term.length >= 2;
  const results = searching ? found : { term: '', orders: [], products: [] };
  const loading = searching && found.term !== term;

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    if (term.length < 2) return undefined;
    let alive = true;
    Promise.allSettled([
      orderAdminApi.list({ search: term, per_page: 5 }),
      productAdminApi.list({ search: term, per_page: 4 }),
    ]).then(([orders, products]) => {
      if (!alive) return;
      setFound({
        term,
        orders: orders.status === 'fulfilled' ? orders.value.items : [],
        products: products.status === 'fulfilled' ? products.value.items : [],
      });
      setActive(0);
    });
    return () => { alive = false; };
  }, [term]);

  const q = encodeURIComponent(results.term);
  // One flat list so the arrow keys walk through everything in order
  const items = results.term ? [
    ...results.orders.map((o) => ({ key: `o${o.id}`, to: `/admin/orders/${o.number}`, order: o })),
    ...results.products.map((p) => ({ key: `p${p.id}`, to: `/admin/products?search=${encodeURIComponent(p.name)}`, product: p })),
    { key: 'all-orders', to: `/admin/orders?search=${q}`, label: `All orders matching “${results.term}”`, icon: ShoppingBag },
    { key: 'all-products', to: `/admin/products?search=${q}`, label: `All products matching “${results.term}”`, icon: Package },
  ] : [];

  const go = (item) => {
    navigate(item.to);
    setOpen(false);
    setText('');
    inputRef.current?.blur();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); setOpen(true); setActive((i) => (i + 1) % items.length); }
    if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); setActive((i) => (i - 1 + items.length) % items.length); }
    if (e.key === 'Enter' && items[active]) { e.preventDefault(); go(items[active]); }
    if (e.key === 'Escape') inputRef.current?.blur();
  };

  const row = (item, i, children) => (
    <li key={item.key}>
      <button
        type="button"
        onMouseEnter={() => setActive(i)}
        onClick={() => go(item)}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${i === active ? 'bg-orange-50' : ''}`}
      >
        {children}
      </button>
    </li>
  );

  const nOrders = results.orders.length;
  const nProducts = results.products.length;

  return (
    <div ref={ref} className="relative hidden w-full max-w-md md:block">
      <label className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-2.5 transition-all focus-within:border-[#E55300] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#E55300]/20">
        {loading
          ? <Loader2 size={17} className="animate-spin text-[#E55300]" />
          : <Search size={17} className="text-slate-400 transition-colors group-focus-within:text-[#E55300]" />}
        <input
          ref={inputRef}
          value={text}
          onChange={(e) => { setText(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search orders, products..."
          aria-label="Search orders and products"
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
        />
        <kbd className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-400 shadow-2xs">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </label>

      {open && (
        <div className="absolute left-0 mt-3 w-full min-w-[26rem] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
          {!results.term ? (
            <p className="px-5 py-6 text-center text-sm text-slate-400">
              {text.trim().length < 2 ? 'Type an order number, phone, customer or product name.' : 'Searching...'}
            </p>
          ) : (
            <ul className="max-h-[26rem] overflow-y-auto p-2">
              {nOrders > 0 && <li className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">Orders</li>}
              {results.orders.map((o, i) => row(items[i], i, (
                <>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-orange-100 text-[#E55300]"><ShoppingBag size={16} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold text-slate-800">{o.number}</span>
                    <span className="block truncate text-xs text-slate-400">{[o.shipping?.name, o.shipping?.phone].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="text-xs font-bold text-slate-700">{formatCurrency(o.total)}</span>
                    <StageBadge order={o} />
                  </span>
                </>
              )))}

              {nProducts > 0 && <li className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">Products</li>}
              {results.products.map((p, j) => row(items[nOrders + j], nOrders + j, (
                <>
                  <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50">
                    {p.image ? <img src={toImageUrl(p.image)} alt="" className="h-full w-full object-contain" /> : <ImageOff size={15} className="text-slate-300" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-800">{p.name}</span>
                    <span className="block truncate text-xs text-slate-400">{p.category?.name ?? ''}</span>
                  </span>
                </>
              )))}

              {nOrders + nProducts === 0 && (
                <li className="px-3 py-4 text-center text-sm text-slate-400">Nothing matches “{results.term}”.</li>
              )}

              <li className="mt-2 border-t border-slate-100 pt-2" />
              {items.slice(nOrders + nProducts).map((item, k) => {
                const Icon = item.icon;
                return row(item, nOrders + nProducts + k, (
                  <>
                    <Icon size={16} className="shrink-0 text-slate-400" />
                    <span className="flex-1 truncate text-sm font-semibold text-slate-600">{item.label}</span>
                    <ArrowRight size={15} className="text-slate-300" />
                  </>
                ));
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
