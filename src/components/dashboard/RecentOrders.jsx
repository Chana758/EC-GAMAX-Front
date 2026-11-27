import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ADMIN_ORDER_STATUS as ORDER_STATUS } from '../../../utils/adminConstants';
import { formatCurrency } from '../../../utils/formatCurrency';

const AVATAR_TONES = [
  'bg-orange-100 text-orange-700',
  'bg-violet-100 text-violet-700',
  'bg-sky-100 text-sky-700',
  'bg-emerald-100 text-emerald-700',
  'bg-rose-100 text-rose-700',
];
const toneFor = (s = '') => AVATAR_TONES[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length];
const initials = (s = '') =>
  s.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

// ISO date from the API -> "Today, 10:42" / "Yesterday, 09:15" / "25 Nov, 14:00"
const when = (iso) => {
  const d = new Date(iso);
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const startOf = (x) => new Date(x).setHours(0, 0, 0, 0);
  const daysAgo = Math.round((startOf(Date.now()) - startOf(d)) / 86400000);

  if (daysAgo === 0) return `Today, ${time}`;
  if (daysAgo === 1) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`;
};

export default function RecentOrders({ orders = [] }) {
  return (
    <section className="h-full rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-black italic tracking-tight text-[#0B1020]">
          Recent <span className="text-[#E55300]">orders</span>
        </h2>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:border-[#E55300] hover:bg-orange-50 hover:text-[#E55300]"
        >
          View all <ArrowRight size={13} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-slate-400">
              <th className="rounded-l-lg bg-slate-50 px-3 py-2.5 font-bold">Order</th>
              <th className="bg-slate-50 px-3 py-2.5 font-bold">Customer</th>
              <th className="bg-slate-50 px-3 py-2.5 font-bold">Total</th>
              <th className="rounded-r-lg bg-slate-50 px-3 py-2.5 font-bold">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const st = ORDER_STATUS[o.status];
              return (
                <tr key={o.number} className="border-b border-slate-50 transition-colors last:border-0 hover:bg-slate-50/70">
                  <td className="px-3 py-3">
                    <Link to={`/admin/orders/${o.number}`} className="font-bold text-[#0B1020] hover:text-[#E55300]">
                      #{o.number}
                    </Link>
                    <p className="text-xs text-slate-400">{when(o.created_at)}</p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${toneFor(o.customer)}`}>
                        {initials(o.customer)}
                      </span>
                      <span className="font-medium text-slate-700">{o.customer}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 font-extrabold text-[#0B1020]">{formatCurrency(o.total)}</td>
                  <td className="px-3 py-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${st?.cls}`}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: st?.color }} />
                      {st?.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {orders.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-400">No orders yet.</p>
        )}
      </div>
    </section>
  );
}