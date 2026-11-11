import { ChevronDown } from 'lucide-react';
import useDropdown from '../../hooks/usedropdown';
import { ADMIN_PAYMENT_STATUS, PAYMENT_METHOD_LABEL } from '../../../utils/adminConstants';
import { STAGES, orderStage } from './orderHelpers';

// Small order badges for the admin (helpers live in orderHelpers.js)
export function StageBadge({ order, size = 'sm' }) {
  const s = STAGES[orderStage(order)] ?? { label: order.status, cls: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' };
  const pad = size === 'lg' ? 'gap-2 px-3.5 py-1.5 text-sm' : 'gap-1.5 px-2.5 py-1 text-xs';
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full font-bold ${pad} ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function PaymentBadge({ status }) {
  const s = ADMIN_PAYMENT_STATUS[status] ?? { label: status, cls: 'bg-slate-100 text-slate-600' };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${s.cls}`}>{s.label}</span>;
}

// "● Paid" + "KHQR" underneath (lists)
export function PaymentLine({ order }) {
  const s = ADMIN_PAYMENT_STATUS[order.payment_status] ?? { label: order.payment_status, dot: 'bg-slate-300', text: 'text-slate-500' };
  return (
    <div className="leading-tight">
      <span className={`inline-flex items-center gap-1.5 text-[13px] font-semibold ${s.text}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
        {s.label}
      </span>
      <span className="mt-0.5 block pl-3 text-xs text-slate-400">{PAYMENT_METHOD_LABEL[order.payment_method] ?? order.payment_method}</span>
    </div>
  );
}

// Round initials badge for a customer (same look as the dashboard)
const AVATAR_TONES = [
  'bg-orange-100 text-orange-700',
  'bg-violet-100 text-violet-700',
  'bg-sky-100 text-sky-700',
  'bg-emerald-100 text-emerald-700',
  'bg-rose-100 text-rose-700',
];

export function CustomerAvatar({ name = '', size = 'h-9 w-9 text-[11px]' }) {
  const tone = AVATAR_TONES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length];
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  return <span className={`grid shrink-0 place-items-center rounded-full font-extrabold ${size} ${tone}`}>{initials}</span>;
}

// Button with a small menu (Print ▾, More ▾, ⋯). items: [{ label, hint?, icon, onClick, danger? }]; falsy items are skipped.
export function ActionMenu({ label, icon: Icon, items, compact = false }) {
  const { open, setOpen, ref } = useDropdown();
  const shown = items.filter(Boolean);
  if (shown.length === 0) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={compact ? label : undefined}
        title={compact ? label : undefined}
        className={`inline-flex items-center gap-1.5 border bg-white font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 ${
          compact ? 'h-9 w-9 justify-center rounded-lg border-slate-200' : 'rounded-xl border-slate-200 px-3.5 py-2.5 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
        } ${open ? '!border-[#E55300] text-[#E55300]' : ''}`}
      >
        {Icon && <Icon size={16} />}
        {!compact && <>{label}<ChevronDown size={15} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} /></>}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
          {shown.map((item) => {
            const ItemIcon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => { setOpen(false); item.onClick(); }}
                className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                  item.danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-orange-50 hover:text-[#E55300]'
                }`}
              >
                {ItemIcon && <ItemIcon size={16} className="mt-0.5 shrink-0" />}
                <span>
                  <span className="block font-semibold">{item.label}</span>
                  {item.hint && <span className="block text-xs text-slate-400">{item.hint}</span>}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
