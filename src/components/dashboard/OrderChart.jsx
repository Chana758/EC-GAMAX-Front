import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { CheckCircle2 } from 'lucide-react';
import { ADMIN_ORDER_STATUS as ORDER_STATUS } from '../../../utils/adminConstants';

export default function OrderChart({ data = [] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  const delivered = data.find((d) => d.status === 'delivered')?.count ?? 0;
  const rate = total ? Math.round((delivered / total) * 100) : 0;

  return (
    <section className="h-full rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <h2 className="text-xl font-black italic tracking-tight text-[#0B1020]">
        Orders by <span className="text-[#E55300]">status</span>
      </h2>
      <p className="text-sm text-slate-400">All orders this month</p>

      <div className="relative mx-auto my-4 h-48 w-48">
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              innerRadius={62}
              outerRadius={90}
              paddingAngle={3}
              cornerRadius={6}
              stroke="none"
            >
              {data.map((d) => (
                <Cell key={d.status} fill={ORDER_STATUS[d.status]?.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-3xl font-black italic leading-none text-[#0B1020]">{total}</p>
            <p className="mt-1 text-xs font-medium text-slate-400">orders</p>
          </div>
        </div>
      </div>

      {/* Insight chip */}
      <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
        <CheckCircle2 size={15} />
        {rate}% of orders delivered successfully
      </div>

      <ul className="grid grid-cols-2 gap-x-5 gap-y-2.5 text-sm">
        {data.map((d) => (
          <li key={d.status} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-slate-600">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ background: ORDER_STATUS[d.status]?.color }}
              />
              <span className="truncate">{ORDER_STATUS[d.status]?.label}</span>
            </span>
            <span className="font-bold text-[#0B1020]">{d.count}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}