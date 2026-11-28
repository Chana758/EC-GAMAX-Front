import { useEffect, useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Loader2, DollarSign, ShoppingBag, Package, XCircle, TrendingUp, TrendingDown, Minus, CalendarDays, ArrowRight, Trophy } from 'lucide-react';
import shopAdminApi from '../../api/shopAdminApi';
import useFlash from '../../hooks/useFlash';
import { apiError, toImageUrl } from '../../components/admin/adminHelpers';
import { formatCurrency } from '../../../utils/formatCurrency';
import { PAYMENT_METHOD_LABEL } from '../../../utils/adminConstants';

// Admin > Sales report: orders the shop confirmed (confirmed, processing, shipped, delivered). Admins only.

const ORANGE = '#E55300';
const PAY_COLORS = { khqr: '#E55300', cod: '#0B1020', aba: '#0EA5E9' };

// Dates in the shop's time (Phnom Penh) as "YYYY-MM-DD"
const iso = (d) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' });
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };

const PRESETS = [
  { key: '7', label: '7D', name: '7 days', from: () => daysAgo(6) },
  { key: '30', label: '30D', name: '30 days', from: () => daysAgo(29) },
  { key: '90', label: '90D', name: '90 days', from: () => daysAgo(89) },
  { key: '365', label: '12M', name: '12 months', from: () => daysAgo(364) },
];

const short = (key, group) => {
  const d = new Date(`${key}${group === 'month' ? '-01' : ''}T00:00:00`);
  return group === 'month'
    ? d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};
const nice = (isoDate) => new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const compact = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `$${v}`);

// +12% / −5% / new / no change, compared with the same number of days before
function Change({ now, before, invert = false }) {
  if (!before && !now) return <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400"><Minus size={13} /> No change</span>;
  if (!before) return <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">New</span>;
  const pct = ((now - before) / before) * 100;
  if (Math.abs(pct) < 0.5) return <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400"><Minus size={13} /> Same</span>;
  const up = pct > 0;
  const good = invert ? !up : up;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${good ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
      <Icon size={13} /> {up ? '+' : '−'}{Math.abs(pct).toFixed(0)}%
    </span>
  );
}

function Stat({ icon: Icon, tone, title, value, now, before, invert, periodName }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}><Icon size={17} /></span>
      </div>
      <p className="mt-2 text-[1.7rem] font-extrabold leading-none tracking-tight text-slate-900">{value}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Change now={now} before={before} invert={invert} />
        <span className="text-xs text-slate-400">vs previous {periodName}</span>
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload, label, metric }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-xl bg-[#0B1020] px-3.5 py-2.5 shadow-xl shadow-slate-900/25">
      <p className="text-[11px] font-semibold text-slate-400">{label}</p>
      <p className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
        <span className="h-2 w-2 rounded-full bg-[#E55300]" />
        {metric === 'revenue' ? formatCurrency(p.revenue) : `${p.orders} order${p.orders === 1 ? '' : 's'}`}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-400">{metric === 'revenue' ? `${p.orders} order${p.orders === 1 ? '' : 's'}` : formatCurrency(p.revenue)}</p>
    </div>
  );
}

const MEDAL = ['bg-amber-100 text-amber-700', 'bg-slate-200 text-slate-700', 'bg-orange-100 text-orange-700'];

export default function ReportsAdmin() {
  const [range, setRange] = useState({ from: daysAgo(29), to: iso(new Date()), preset: '30' });
  const [metric, setMetric] = useState('revenue');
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

  const periodName = PRESETS.find((p) => p.key === range.preset)?.name ?? 'period';
  const chart = useMemo(() => (report?.series ?? []).map((p) => ({ ...p, label: short(p.date, report.group) })), [report]);
  const payTotal = (report?.by_payment ?? []).reduce((s, m) => s + m.revenue, 0);
  const topMax = Math.max(1, ...(report?.top_products ?? []).map((p) => p.revenue));

  const t = report?.totals;
  const prev = report?.previous ?? {};

  return (
    <div className="space-y-6">
      {flashNode}

      {/* Title and dates on one row */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold italic text-slate-900">Sales report</h1>
          <p className="text-sm text-slate-500">Orders the shop confirmed. Cancelled and unpaid orders are not counted as sales.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-2xl bg-white p-1 shadow-xs ring-1 ring-slate-200">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                title={p.name}
                onClick={() => setRange({ from: p.from(), to: iso(new Date()), preset: p.key })}
                className={`rounded-xl px-3.5 py-1.5 text-sm font-bold transition ${range.preset === p.key ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-1.5 shadow-xs ring-1 ring-slate-200">
            <CalendarDays size={16} className="text-slate-400" />
            <input type="date" aria-label="From" className="bg-transparent text-sm font-semibold text-slate-700 outline-none" value={range.from} max={range.to}
              onChange={(e) => e.target.value && setRange((r) => ({ ...r, from: e.target.value, preset: null }))} />
            <ArrowRight size={14} className="text-slate-300" />
            <input type="date" aria-label="To" className="bg-transparent text-sm font-semibold text-slate-700 outline-none" value={range.to} min={range.from}
              onChange={(e) => e.target.value && setRange((r) => ({ ...r, to: e.target.value, preset: null }))} />
          </div>
        </div>
      </div>

      {!report ? (
        <div className="rounded-3xl border border-slate-200 bg-white py-24 text-center">{loading && <Loader2 className="mx-auto animate-spin text-[#E55300]" />}</div>
      ) : (
        <div className={`space-y-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {/* Big numbers, each compared with the days just before */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Stat icon={DollarSign} tone="bg-emerald-50 text-emerald-600" title="Revenue" value={formatCurrency(t.revenue)} now={t.revenue} before={prev.revenue} periodName={periodName} />
            <Stat icon={ShoppingBag} tone="bg-sky-50 text-sky-600" title="Orders" value={t.orders} now={t.orders} before={prev.orders} periodName={periodName} />
            <Stat icon={TrendingUp} tone="bg-violet-50 text-violet-600" title="Average order" value={formatCurrency(t.average)} now={t.average} before={prev.average} periodName={periodName} />
            <Stat icon={Package} tone="bg-orange-50 text-[#E55300]" title="Items sold" value={t.items} now={t.items} before={prev.items} periodName={periodName} />
            <Stat icon={XCircle} tone="bg-red-50 text-red-500" title="Cancelled" value={t.cancelled} now={t.cancelled} before={prev.cancelled} invert periodName={periodName} />
          </div>

          {/* Revenue (or orders) over time */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900">{metric === 'revenue' ? 'Revenue' : 'Orders'} by {report.group}</p>
                <p className="text-xs text-slate-400">{nice(report.from)} – {nice(report.to)}</p>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                {[['revenue', 'Revenue'], ['orders', 'Orders']].map(([k, l]) => (
                  <button key={k} type="button" onClick={() => setMetric(k)}
                    className={`rounded-lg px-3 py-1.5 transition ${metric === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chart} margin={{ left: 0, right: 8, top: 8 }}>
                  <defs>
                    <linearGradient id="reportFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={ORANGE} stopOpacity={0.28} />
                      <stop offset="100%" stopColor={ORANGE} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="#eef2f7" strokeDasharray="4 4" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} minTickGap={16} dy={6} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} width={52}
                    allowDecimals={metric !== 'orders'} tickFormatter={(v) => (metric === 'revenue' ? compact(v) : v)} />
                  <Tooltip content={<ChartTooltip metric={metric} />} cursor={{ stroke: ORANGE, strokeOpacity: 0.25, strokeWidth: 2 }} />
                  <Area type="monotone" dataKey={metric} stroke={ORANGE} strokeWidth={2.5} fill="url(#reportFill)"
                    dot={chart.length <= 31 ? { r: 3, fill: '#fff', stroke: ORANGE, strokeWidth: 2 } : false}
                    activeDot={{ r: 5, fill: ORANGE, stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Best sellers */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
              <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
                <Trophy size={17} className="text-amber-500" />
                <p className="text-sm font-bold text-slate-900">Best-selling products</p>
              </div>
              {report.top_products.length === 0 ? (
                <p className="px-6 py-14 text-center text-sm text-slate-400">No sales in these dates yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {report.top_products.map((p, i) => (
                    <li key={p.product_id ?? p.name} className="flex items-center gap-4 px-6 py-3.5">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-black ${MEDAL[i] ?? 'bg-slate-50 text-slate-400'}`}>{i + 1}</span>
                      <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-100 bg-white">
                        {p.image ? <img src={toImageUrl(p.image)} alt="" className="h-full w-full object-contain p-1" /> : <Package size={18} className="text-slate-300" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{p.name}</p>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-[#E55300]" style={{ width: `${(p.revenue / topMax) * 100}%` }} />
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-bold tabular-nums text-slate-900">{formatCurrency(p.revenue)}</p>
                        <p className="text-xs tabular-nums text-slate-400">{p.quantity} sold</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* How customers paid */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <p className="mb-4 text-sm font-bold text-slate-900">How customers paid</p>
              {report.by_payment.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-400">No sales in these dates yet.</p>
              ) : (
                <>
                  <div className="relative mx-auto h-44 w-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={report.by_payment} dataKey="revenue" nameKey="method" innerRadius="70%" outerRadius="100%" paddingAngle={report.by_payment.length > 1 ? 3 : 0} stroke="none">
                          {report.by_payment.map((m) => <Cell key={m.method} fill={PAY_COLORS[m.method] ?? '#94a3b8'} />)}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total</p>
                        <p className="text-lg font-extrabold text-slate-900">{compact(Math.round(payTotal))}</p>
                      </div>
                    </div>
                  </div>
                  <ul className="mt-5 space-y-3">
                    {report.by_payment.map((m) => (
                      <li key={m.method} className="flex items-center gap-3 text-sm">
                        <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: PAY_COLORS[m.method] ?? '#94a3b8' }} />
                        <span className="flex-1 font-semibold text-slate-700">{PAYMENT_METHOD_LABEL[m.method] ?? m.method}</span>
                        <span className="text-xs text-slate-400">{m.orders} order{m.orders === 1 ? '' : 's'}</span>
                        <span className="w-12 text-right text-xs font-bold text-slate-500">{payTotal ? Math.round((m.revenue / payTotal) * 100) : 0}%</span>
                        <span className="w-24 text-right font-bold tabular-nums text-slate-900">{formatCurrency(m.revenue)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
