// Order helpers shared by the admin order pages, header bell and search.
import { PhoneCall, QrCode, Undo2, Truck } from 'lucide-react';

// Shortcuts to the orders that need someone now. Same rules as GET /admin/orders/summary,
// so the number on a card / in the bell always matches the list it opens.
export const ORDER_VIEWS = [
  {
    key: 'to_call',
    label: 'To call',
    hint: 'COD · confirm by phone',
    icon: PhoneCall,
    tone: 'bg-yellow-100 text-yellow-700',
    iconCls: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/30',
    hover: 'hover:bg-amber-50/60',
    bar: 'bg-yellow-400',
    card: 'from-amber-50 via-white to-amber-100/70 border-amber-200/80',
    solid: 'from-amber-400 to-orange-500 shadow-amber-500/30',
    text: 'text-amber-700',
    num: 'text-amber-600',
    ring: 'ring-amber-400',
    params: { status: 'pending_confirmation' },
  },
  {
    key: 'payment_to_check',
    label: 'Payments to check',
    hint: 'KHQR · customer says paid',
    icon: QrCode,
    tone: 'bg-blue-100 text-blue-700',
    iconCls: 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/30',
    hover: 'hover:bg-blue-50/60',
    bar: 'bg-blue-500',
    card: 'from-blue-50 via-white to-indigo-100/70 border-blue-200/80',
    solid: 'from-blue-500 to-indigo-600 shadow-blue-500/30',
    text: 'text-blue-700',
    num: 'text-blue-600',
    ring: 'ring-blue-400',
    params: { status: 'pending', payment_status: 'submitted' },
  },
  {
    key: 'to_refund',
    label: 'To refund',
    hint: 'Overpaid or cancelled',
    icon: Undo2,
    tone: 'bg-red-100 text-red-700',
    iconCls: 'bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md shadow-rose-500/30',
    hover: 'hover:bg-rose-50/60',
    bar: 'bg-red-500',
    card: 'from-rose-50 via-white to-red-100/70 border-rose-200/80',
    solid: 'from-rose-500 to-red-600 shadow-rose-500/30',
    text: 'text-rose-700',
    num: 'text-rose-600',
    ring: 'ring-rose-400',
    params: { needs_refund: '1' },
  },
  {
    key: 'to_ship',
    label: 'To pack & ship',
    hint: 'Confirmed, not shipped',
    icon: Truck,
    tone: 'bg-sky-100 text-sky-700',
    iconCls: 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white shadow-md shadow-sky-500/30',
    hover: 'hover:bg-sky-50/60',
    bar: 'bg-sky-500',
    card: 'from-sky-50 via-white to-cyan-100/70 border-sky-200/80',
    solid: 'from-sky-500 to-cyan-600 shadow-sky-500/30',
    text: 'text-sky-700',
    num: 'text-sky-600',
    ring: 'ring-sky-400',
    params: { status: 'confirmed,processing' },
  },
];

export const viewLink = (view) => `/admin/orders?${new URLSearchParams(view.params)}`;

// One word for where an order is. "pending" is split in two: still waiting for the money,
// or the customer says they paid and staff must check the bank app.
export const STAGES = {
  awaiting_payment: { label: 'Awaiting payment', cls: 'bg-amber-100/70 text-amber-700', dot: 'bg-amber-500' },
  payment_to_check: { label: 'Check payment', cls: 'bg-blue-100/70 text-blue-700', dot: 'bg-blue-500' },
  to_call: { label: 'To call', cls: 'bg-yellow-100/80 text-yellow-800', dot: 'bg-yellow-500' },
  confirmed: { label: 'To pack', cls: 'bg-sky-100/70 text-sky-700', dot: 'bg-sky-500' },
  processing: { label: 'Packing', cls: 'bg-indigo-100/70 text-indigo-700', dot: 'bg-indigo-500' },
  shipped: { label: 'Shipped', cls: 'bg-orange-100/70 text-orange-700', dot: 'bg-[#E55300]' },
  delivered: { label: 'Delivered', cls: 'bg-emerald-100/70 text-emerald-700', dot: 'bg-emerald-500' },
  cancelled: { label: 'Cancelled', cls: 'bg-red-100/70 text-red-700', dot: 'bg-red-500' },
};

export const orderStage = (o) => {
  if (o.status === 'pending') return o.payment_status === 'submitted' ? 'payment_to_check' : 'awaiting_payment';
  if (o.status === 'pending_confirmation') return 'to_call';
  return o.status;
};

// Someone has to do something now (orange dot in the list)
export const needsAction = (o) =>
  ['to_call', 'payment_to_check'].includes(orderStage(o))
  || o.payment_status === 'overpaid'
  || (o.status === 'cancelled' && o.amount_paid > 0);

// "10 Nov 2026, 14:05"
export const formatDateTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// "14:05" today, "10 Nov, 14:05" otherwise
export const formatShort = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === new Date().toDateString()) return `Today, ${time}`;
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, ${time}`;
};
