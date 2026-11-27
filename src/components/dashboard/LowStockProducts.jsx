import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle } from 'lucide-react';

export default function LowStockProducts({ items = [] }) {
  return (
    <section className="h-full rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-xl font-black italic tracking-tight text-[#0B1020]">
            Low <span className="text-[#E55300]">stock</span>
          </h2>
          {items.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-500">
              <AlertTriangle size={11} /> {items.length}
            </span>
          )}
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 transition-colors hover:text-[#E55300]"
        >
          View all <ArrowRight size={13} />
        </Link>
      </div>

      <ul className="space-y-3">
        {items.map((p) => {
          const out = p.stock === 0;
          const pct = Math.max(4, Math.min(100, p.stock * 10));
          return (
            <li
              key={p.id}
              className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition-colors hover:border-slate-200 hover:bg-slate-50/60"
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50 p-1">
                <img
                  src={p.image || '/images/placeholder.png'}
                  alt=""
                  className="h-full w-full object-contain"
                  onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
                />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-[#0B1020]">{p.title}</p>
                <p className="text-xs text-slate-400">{p.category}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${out ? 'bg-red-500' : 'bg-amber-400'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    out ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {out ? 'Out of stock' : `${p.stock} left`}
                </span>
                <Link
                  to="/admin/products"
                  className="text-xs font-bold text-[#E55300] hover:underline"
                >
                  Restock
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      {items.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-400">Every product has enough stock.</p>
      )}
    </section>
  );
}