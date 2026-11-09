/**
 * Ranked list with coloured progress bars (like "Session by country").
 * items: [{ label, value, color, icon? }]  — percent is computed from value.
 */
export default function ProgressList({ title, accent, subtitle, items = [], formatValue = (v) => v }) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;

  return (
    <section className="h-full rounded-2xl border border-slate-200/70 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <h2 className="text-xl font-black italic tracking-tight text-[#0B1020]">
        {title} <span className="text-[#E55300]">{accent}</span>
      </h2>
      {subtitle && <p className="text-sm text-slate-400">{subtitle}</p>}

      <ul className="mt-5 space-y-4">
        {items.map(({ label, value, color, icon: Icon }) => {
          const pct = Math.round((value / total) * 100);
          return (
            <li key={label}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-3">
                  {Icon && (
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                      style={{ background: `${color}1A`, color }}
                    >
                      <Icon size={17} />
                    </span>
                  )}
                  <span className="truncate text-sm font-semibold text-slate-700">{label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-sm">
                  <span className="font-extrabold text-[#0B1020]">{formatValue(value)}</span>
                  <span
                    className="rounded-md px-1.5 py-0.5 text-[11px] font-bold"
                    style={{ background: `${color}1A`, color }}
                  >
                    {pct}%
                  </span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, background: color }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}