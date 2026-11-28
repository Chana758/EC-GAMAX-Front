// Small segmented filter used on the admin list pages: [{ value, label, count? }]
export default function AdminTabs({ tabs, value, onChange }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-slate-100 p-1">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(t.value)}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            value === t.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {t.label}
          {t.count > 0 && <span className="ml-2 rounded-full bg-[#E55300] px-2 py-0.5 text-[11px] font-bold text-white">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
