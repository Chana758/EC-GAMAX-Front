import { PhoneCall, QrCode, Undo2, Truck } from 'lucide-react';
import { ADMIN_ORDER_STATUS, ADMIN_PAYMENT_STATUS } from '../../../utils/adminConstants';

// Shortcuts to the orders that need someone now. Same rules as GET /admin/orders/summary,
// so the number on a card / in the bell always matches the list it opens.
export const ORDER_VIEWS = [
  {
    key: 'to_call',
    label: 'To call',
    hint: 'Cash on delivery: call to confirm',
    icon: PhoneCall,
    tone: 'bg-yellow-100 text-yellow-700',
    params: { status: 'pending_confirmation' },
  },
  {
    key: 'payment_to_check',
    label: 'Payments to check',
    hint: 'KHQR: customer says paid',
    icon: QrCode,
    tone: 'bg-blue-100 text-blue-700',
    params: { status: 'pending', payment_status: 'submitted' },
  },
  {
    key: 'to_refund',
    label: 'To refund',
    hint: 'Overpaid, or cancelled after paying',
    icon: Undo2,
    tone: 'bg-red-100 text-red-700',
    params: { needs_refund: '1' },
  },
  {
    key: 'to_ship',
    label: 'To pack & ship',
    hint: 'Confirmed, not shipped yet',
    icon: Truck,
    tone: 'bg-sky-100 text-sky-700',
    params: { status: 'confirmed,processing' },
  },
];

export const viewLink = (view) => `/admin/orders?${new URLSearchParams(view.params)}`;

export function StatusBadge({ status }) {
  const s = ADMIN_ORDER_STATUS[status] ?? { label: status, cls: 'bg-slate-100 text-slate-600' };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${s.cls}`}>{s.label}</span>;
}

export function PaymentBadge({ status }) {
  const s = ADMIN_PAYMENT_STATUS[status] ?? { label: status, cls: 'bg-slate-100 text-slate-600' };
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${s.cls}`}>{s.label}</span>;
}

// "10 Nov 2026, 14:05"
export const formatDateTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
