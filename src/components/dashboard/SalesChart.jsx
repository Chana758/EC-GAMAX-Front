import { useMemo, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../../utils/formatCurrency';

const RANGES = [
  { key: 'week', label: '7 days' },
  { key: 'month', label: '30 days' },
  { key: 'year', label: '12 months' },
];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-[#0B1020] px-3.5 py-2.5 shadow-xl shadow-slate-900/25">
      <p className="text-[11px] font-semibold text-slate-400">{label}</p>
      <p className="mt-1 flex items-center gap-2 text-sm font-bold text-white">
        <span className="h-2 w-2 rounded-full bg-[#E55300]" />
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
}

const Mini = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-xs font-medium text-slate-400">{label}</p>
    <p className="mt-0.5 truncate text-lg font-black italic tracking-tight text-[#0B1020]">{value}</p>
  </div>
);

export default function SalesChart({ data }) {
  const [range, setRange] = useState('week');
  const rows = useMemo(() => data?.[range] ?? [], [data, range]);

  const { total, avg, best } = useMemo(() => {
    const sum = rows.reduce((s, r) => s + r.revenue, 0);
    const top = rows.reduce((m, r) => (r.revenue > (m?.revenue ?? -1) ? r : m), null);
    return { total: sum, avg: rows.length ? sum / rows.length : 0, best: top };
  }, [rows]);

  // Labels come from the API ("Mon", "27 Nov", "Nov"), so they can be shown as they are
  const bestLabel = best && best.revenue > 0 ? best.label : '—';

  return (
    <section className="h-full rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black italic tracking-tight text-[#0B1020]">
            Sales <span className="text-[#E55300]">overview</span>
          </h2>
          <p className="text-sm text-slate-400">Money received, minus refunds</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                range === r.key
                  ? 'bg-white text-[#0B1020] shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary row */}
      <div className="mt-5 grid grid-cols-3 gap-4 border-y border-dashed border-slate-200 py-4">
        <Mini label="Total revenue" value={formatCurrency(total)} />
        <Mini label={range === 'year' ? 'Avg / month' : 'Avg / day'} value={formatCurrency(avg)} />
        <Mini label={range === 'year' ? 'Best month' : 'Best day'} value={bestLabel} />
      </div>

      <div className="mt-5 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ left: -8, right: 8, top: 10 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E55300" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#E55300" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={16}
              tick={{ fontSize: 12, fill: '#94A3B8' }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: '#94A3B8' }}
              tickFormatter={(v) => (v >= 1000 ? `$${v / 1000}k` : `$${v}`)}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: '#E55300', strokeDasharray: '4 4', strokeOpacity: 0.5 }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#E55300"
              strokeWidth={3}
              fill="url(#salesFill)"
              activeDot={{ r: 5, fill: '#fff', stroke: '#E55300', strokeWidth: 3 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}