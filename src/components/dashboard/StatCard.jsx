import { TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

// One strong card (highlight, orange) and soft tinted cards in their own colour:
// coloured but calm next to each other.
const TONES = {
  orange: { card: 'border-orange-100 from-orange-50', icon: 'bg-[#E55300] shadow-[#E55300]/30', blob: 'bg-[#E55300]/10', stroke: '#E55300' },
  violet: { card: 'border-violet-100 from-violet-50', icon: 'bg-violet-600 shadow-violet-600/30', blob: 'bg-violet-500/10', stroke: '#7C3AED' },
  sky: { card: 'border-sky-100 from-sky-50', icon: 'bg-sky-500 shadow-sky-500/30', blob: 'bg-sky-500/10', stroke: '#0EA5E9' },
  rose: { card: 'border-rose-100 from-rose-50', icon: 'bg-rose-500 shadow-rose-500/30', blob: 'bg-rose-500/10', stroke: '#F43F5E' },
};

/**
 * tone:          orange | violet | sky | rose
 * highlight:     the strong orange card (one per row); the others are soft tinted cards
 * lowerIsBetter: a falling number is good news (e.g. out-of-stock count)
 * spark:         array of numbers for the mini chart
 * delta = null:  no trend (nothing to compare with): shows `note` instead
 * compareLabel:  text after the trend, default "vs last month"
 */
export default function StatCard({
  label,
  value,
  delta = 0,
  icon: Icon,
  tone = 'orange',
  highlight = false,
  lowerIsBetter = false,
  spark = [],
  note = '',
  compareLabel = 'vs last month',
}) {
  const hasDelta = delta !== null && delta !== undefined;
  const up = (delta ?? 0) >= 0;
  const good = lowerIsBetter ? !up : up;
  const t = TONES[tone] ?? TONES.orange;
  const gid = `spark-${label.replace(/\W/g, '')}`;
  const data = spark.map((v, i) => ({ i, v }));
  const stroke = highlight ? '#FFFFFF' : t.stroke;

  const pill = highlight
    ? 'bg-white/20 text-white'
    : good
      ? 'bg-emerald-50 text-emerald-600'
      : 'bg-red-50 text-red-500';

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 ${
        highlight
          ? 'border-transparent bg-gradient-to-br from-[#F26A1B] via-[#E55300] to-[#C24100] text-white shadow-xl shadow-[#E55300]/25'
          : `bg-gradient-to-br ${t.card} via-white to-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-lg hover:shadow-slate-900/5`
      }`}
    >
      {highlight && (
        <>
          <span className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <span className="pointer-events-none absolute -bottom-14 right-12 h-28 w-28 rounded-full bg-white/10" />
        </>
      )}
      {!highlight && <span className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full ${t.blob}`} />}

      <div className="relative flex items-start justify-between">
        <p className={`text-sm font-semibold ${highlight ? 'text-white/85' : 'text-slate-500'}`}>{label}</p>
        <span
          className={`grid h-10 w-10 place-items-center rounded-xl ${
            highlight ? 'bg-white/20 text-white' : `${t.icon} text-white shadow-lg`
          }`}
        >
          <Icon size={18} />
        </span>
      </div>

      <div className="relative mt-3 flex items-end justify-between gap-3">
        <p className={`text-3xl font-black italic leading-none tracking-tight ${highlight ? '' : 'text-slate-900'}`}>{value}</p>
        {data.length > 1 && (
          <div className="h-10 w-24 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
                <defs>
                  <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={stroke} stopOpacity={highlight ? 0.45 : 0.3} />
                    <stop offset="100%" stopColor={stroke} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={stroke}
                  strokeWidth={2}
                  fill={`url(#${gid})`}
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <p className="relative mt-3.5 flex items-center gap-2 text-xs">
        {hasDelta && (
          <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-bold ${pill}`}>
            {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(delta)}%
          </span>
        )}
        <span className={`truncate ${highlight ? 'text-white/75' : 'text-slate-400'}`}>{hasDelta ? compareLabel : note}</span>
      </p>
    </div>
  );
}