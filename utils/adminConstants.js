export const ADMIN_ORDER_STATUS = {
    pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-700', color: '#F59E0B' },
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
  USER: 'user.view',
  COUPON: 'coupon.view',
  REVIEW: 'review.view',
  BANNER: 'banner.view',
  REPORT: 'report.view',
  ACTIVITY: 'activity.view',
  SETTING: 'setting.view',
};