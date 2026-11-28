import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Loader2, DollarSign, ShoppingBag, Package, XCircle, TrendingUp } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useFlash from '../../hooks/useFlash';
import { inputCls } from '../../components/admin/AdminUI';
import { apiError } from '../../components/admin/adminHelpers';
import { formatCurrency } from '../../../utils/formatCurrency';
import { PAYMENT_METHOD_LABEL } from '../../../utils/adminConstants';

// Dates in the shop's time (Phnom Penh) as "YYYY-MM-DD"
const iso = (d) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' });
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };

const PRESETS = [
  { key: '7', label: '7 days', from: () => daysAgo(6) },
  { key: '30', label: '30 days', from: () => daysAgo(29) },
  { key: '90', label: '90 days', from: () => daysAgo(89) },
  { key: '365', label: '12 months', from: () => daysAgo(364) },
];

const label = (key, group) => {
  const d = new Date(`${key}${group === 'month' ? '-01' : ''}T00:00:00`);
  return group === 'month'
    ? d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

function Stat({ icon: Icon, title, value, tone }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
      <span className={`mb-3 grid h-10 w-10 place-items-center rounded-2xl ${tone}`}><Icon size={18} /></span>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
      <p className="mt-1 text-2xl font-extrabold text-slate-900">{value}</p>
    </div>
  );
}

// Admin > Sales report: orders the shop confirmed (confirmed, processing, shipped, delivered). Admins only.
export default function ReportsAdmin() {
  const [range, setRange] = useState({ from: daysAgo(29), to: iso(new Date()), preset: '30' });
  const [report, setReport] = useState(null);
  const [loadedKey, setLoadedKey] = useState(null);
  const [flashNode, flash] = useFlash();
  const key = `${range.from}:${range.to}`;
  const loading = loadedKey !== key;

  useEffect(() => {
    let alive = true;
    shopAdminApi
      .salesReport({ from: range.from, to: range.to })
      .then((data) => alive && setReport(data))
      .catch((err) => alive && flash(err?.response?.status === 403 ? 'The sales report is for admins.' : apiError(err), 'error'))
      .finally(() => alive && setLoadedKey(key));
    return () => { alive = false; };
  }, [range.from, range.to, key, flash]);

  const t = report?.totals;
  const chart = (report?.series ?? []).map((p) => ({ ...p, label: label(p.date, report.group) }));

  return (
    <div className="space-y-6">
      {flashNode}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Sales report</h1>
          <p className="text-sm text-slate-500">Orders the shop confirmed. Cancelled and unpaid orders are not counted as sales.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setRange({ from: p.from(), to: iso(new Date()), preset: p.key })}
              className={`rounded-xl px-3 py-2 text-sm font-semibold ${range.preset === p.key ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}
            >
              {p.label}
            </button>
          ))}
          <input type="date" className={`${inputCls} w-auto`} value={range.from} max={range.to} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value, preset: null }))} />
          <input type="date" className={`${inputCls} w-auto`} value={range.to} min={range.from} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value, preset: null }))} />
        </div>
      </div>

      {!report ? (
        <div className="py-20 text-center">{loading && <Loader2 className="mx-auto animate-spin text-[#E55300]" />}</div>
      ) : (
        <>
          <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-5 ${loading ? 'opacity-60' : ''}`}>
            <Stat icon={DollarSign} title="Revenue" value={formatCurrency(t.revenue)} tone="bg-emerald-50 text-emerald-600" />
            <Stat icon={ShoppingBag} title="Orders" value={t.orders} tone="bg-sky-50 text-sky-600" />
            <Stat icon={TrendingUp} title="Average order" value={formatCurrency(t.average)} tone="bg-violet-50 text-violet-600" />
            <Stat icon={Package} title="Items sold" value={t.items} tone="bg-orange-50 text-[#E55300]" />
            <Stat icon={XCircle} title="Cancelled" value={t.cancelled} tone="bg-red-50 text-red-500" />
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="mb-4 text-sm font-bold text-slate-900">Revenue by {report.group}</p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ left: 8, right: 8 }}>
                  <CartesianGrid vertical={false} stroke="#eef2f7" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} minTickGap={12} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} width={60} />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    formatter={(v, name) => (name === 'revenue' ? [formatCurrency(v), 'Revenue'] : [v, 'Orders'])}
                    labelStyle={{ fontWeight: 700 }}
                  />
                  <Bar dataKey="revenue" fill="#E55300" radius={[6, 6, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
              <p className="border-b border-slate-100 px-5 py-4 text-sm font-bold text-slate-900">Best-selling products</p>
              {report.top_products.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm text-slate-400">No sales in these dates.</p>
              ) : (
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-100">
                    {report.top_products.map((p, i) => (
                      <tr key={p.product_id ?? p.name}>
                        <td className="w-10 px-5 py-3 font-bold text-slate-400">{i + 1}</td>
                        <td className="py-3 font-semibold text-slate-900">{p.name}</td>
                        <td className="px-5 py-3 text-right tabular-nums text-slate-500">{p.quantity} sold</td>
                        <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatCurrency(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="mb-4 text-sm font-bold text-slate-900">By payment</p>
              {report.by_payment.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-400">No sales in these dates.</p>
              ) : (
                <ul className="space-y-3">
                  {report.by_payment.map((m) => (
                    <li key={m.method} className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-700">{PAYMENT_METHOD_LABEL[m.method] ?? m.method}</span>
                      <span className="tabular-nums text-slate-500">{m.orders} · <b className="text-slate-900">{formatCurrency(m.revenue)}</b></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
