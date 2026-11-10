export const ADMIN_ORDER_STATUS = {
    pending: { label: 'Awaiting payment', cls: 'bg-amber-100 text-amber-700', color: '#F59E0B' },
    pending_confirmation: { label: 'Awaiting call', cls: 'bg-yellow-100 text-yellow-700', color: '#EAB308' },
    confirmed: { label: 'Confirmed', cls: 'bg-sky-100 text-sky-700', color: '#0EA5E9' },
    processing: { label: 'Processing', cls: 'bg-indigo-100 text-indigo-700', color: '#6366F1' },
    shipped: { label: 'Shipped', cls: 'bg-orange-100 text-orange-700', color: '#E55300' },
    delivered: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-700', color: '#10B981' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700', color: '#EF4444' },
    refunded: { label: 'Refunded', cls: 'bg-slate-200 text-slate-700', color: '#64748B' },
};

export const PERMISSION = {
  DASHBOARD: 'dashboard.view',
  PRODUCT: 'product.view',
  CATEGORY: 'category.view',
  ORDER: 'order.view',
  ORDER_UPDATE: 'order.update',
  PAYMENT_RECORD: 'payment.record',
  PAYMENT_REFUND: 'payment.refund',
  USER: 'user.view',
  COUPON: 'coupon.view',
  REVIEW: 'review.view',
  BANNER: 'banner.view',
  REPORT: 'report.view',
  ACTIVITY: 'activity.view',
  SETTING: 'setting.view',
};
// Money state of an order (from its payment rows)
export const ADMIN_PAYMENT_STATUS = {
  unpaid: { label: 'Unpaid', cls: 'bg-slate-100 text-slate-600' },
  submitted: { label: 'Check payment', cls: 'bg-blue-100 text-blue-700' },
  partially_paid: { label: 'Part paid', cls: 'bg-amber-100 text-amber-700' },
  paid: { label: 'Paid', cls: 'bg-emerald-100 text-emerald-700' },
  overpaid: { label: 'Overpaid', cls: 'bg-red-100 text-red-700' },
  refunded: { label: 'Refunded', cls: 'bg-slate-200 text-slate-700' },
};

export const PAYMENT_METHOD_LABEL = {
  khqr: 'KHQR',
  cod: 'Cash on delivery',
  cash: 'Cash',
  card: 'Card',
  bank_transfer: 'Bank transfer',
};

export const CHANNEL_LABEL = {
  web: 'Website',
  store: 'Store',
  telegram: 'Telegram',
  facebook: 'Facebook',
  phone: 'Phone',
};

// Who issued a transaction reference (payments.provider)
export const PAYMENT_PROVIDERS = [
  { value: 'bakong', label: 'Bakong (KHQR)' },
  { value: 'aba', label: 'ABA' },
  { value: 'aclb', label: 'ACLEDA' },
  { value: 'wing', label: 'Wing' },
  { value: 'bank', label: 'Other bank' },
  { value: 'card', label: 'Card terminal' },
  { value: 'shop', label: 'Shop receipt' },
  { value: 'courier', label: 'Courier slip' },
];

export const DEFAULT_PROVIDER = {
  khqr: 'bakong',
  bank_transfer: 'bank',
  card: 'card',
  cash: 'shop',
  cod: 'courier',
};

// Label for the button that moves an order to a status
export const STATUS_ACTION = {
  confirmed: 'Confirm order',
  processing: 'Start packing',
  shipped: 'Mark shipped',
  delivered: 'Mark delivered',
  cancelled: 'Cancel order',
};
