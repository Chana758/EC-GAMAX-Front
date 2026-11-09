import {
  DollarSign, ShoppingBag, Users, PackageX,
  CalendarDays, Download,
  Cpu, Laptop, Monitor, Zap, CreditCard, QrCode, Banknote,
} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import SalesChart from '../components/dashboard/SalesChart';
import OrderChart from '../components/dashboard/OrderChart';
import RecentOrders from '../components/dashboard/RecentOrders';
import LowStockProducts from '../components/dashboard/LowStockProducts';
import ProgressList from '../components/dashboard/ProgressList';
import { formatCurrency } from '../../utils/formatCurrency';

// Mock data សម្រាប់ design — ពេលក្រោយជំនួសដោយ GET /admin/dashboard/stats
const DATA = {
  totals: { revenue: 48250.5, orders: 312, customers: 1184, outOfStock: 6 },
  delta: { revenue: 12.4, orders: 8.1, customers: 3.6, outOfStock: -2.0 },
  spark: {
    revenue: [28, 32, 30, 38, 36, 44, 41, 50, 47, 56, 60, 66],
    orders: [20, 24, 22, 27, 30, 28, 33, 31, 36, 38, 37, 42],
    customers: [30, 31, 34, 33, 36, 38, 37, 41, 43, 42, 46, 48],
    outOfStock: [9, 8, 9, 8, 7, 8, 7, 7, 6, 7, 6, 6],
  },
  sales: {
    week: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => ({
      label,
      revenue: [3200, 4100, 3800, 5200, 6100, 7400, 5900][i],
    })),
    month: Array.from({ length: 30 }, (_, i) => ({
      label: `${i + 1}`,
      revenue: 2500 + Math.round(Math.sin(i / 3) * 1200 + i * 90),
    })),
    year: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((label, i) => ({
      label,
      revenue: 18000 + i * 2600 + (i % 3) * 3000,
    })),
  },
  orderStatus: [
    { status: 'pending', count: 42 },
    { status: 'confirmed', count: 38 },
    { status: 'processing', count: 31 },
    { status: 'shipped', count: 54 },
    { status: 'delivered', count: 128 },
    { status: 'cancelled', count: 14 },
    { status: 'refunded', count: 5 },
  ],
  topCategories: [
    { label: 'Graphic Cards', value: 18420, color: '#E55300', icon: Cpu },
    { label: 'Laptops', value: 14210, color: '#7C3AED', icon: Laptop },
    { label: 'Monitors', value: 9650, color: '#0EA5E9', icon: Monitor },
    { label: 'Power Supply', value: 5970, color: '#10B981', icon: Zap },
  ],
  payments: [
    { label: 'ABA PayWay', value: 156, color: '#E55300', icon: CreditCard },
    { label: 'KHQR', value: 98, color: '#7C3AED', icon: QrCode },
    { label: 'Cash on delivery', value: 58, color: '#10B981', icon: Banknote },
  ],
  recentOrders: [
    { id: 1, order_no: 'GMX-10482', customer: 'Sokha Chan', total: 1599.99, status: 'pending', created_at: 'Today, 10:42' },
    { id: 2, order_no: 'GMX-10481', customer: 'Dara Kim', total: 349.99, status: 'confirmed', created_at: 'Today, 09:15' },
    { id: 3, order_no: 'GMX-10480', customer: 'Vanna Sok', total: 2499.99, status: 'shipped', created_at: 'Yesterday' },
    { id: 4, order_no: 'GMX-10479', customer: 'Srey Pich', total: 139.99, status: 'delivered', created_at: 'Yesterday' },
    { id: 5, order_no: 'GMX-10478', customer: 'Rith Heng', total: 699.99, status: 'cancelled', created_at: '2 days ago' },
  ],
  lowStock: [
    { id: 4, title: 'NVIDIA GeForce RTX 4070 Ti · 12GB Standard', category: 'Graphic Cards', stock: 0, image: '/images/pic1.png' },
    { id: 9, title: 'Corsair RMx · 850W', category: 'Power Supply', stock: 3, image: '/images/pic2.png' },
    { id: 12, title: 'BenQ PD3220U 32" 4K', category: 'Monitors', stock: 2, image: '/images/pic3.png' },
  ],
};

export default function Dashboard() {
  const { totals: t, delta: d, spark: s } = DATA;
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black italic tracking-tight text-[#0B1020]">
            Dash<span className="text-[#E55300]">board</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">Today’s sales, orders and stock at a glance.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:inline-flex">
            <CalendarDays size={16} className="text-[#E55300]" />
            {today}
          </span>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#E55300] hover:text-[#E55300]"
          >
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard highlight label="Revenue" value={formatCurrency(t.revenue)} delta={d.revenue} icon={DollarSign} spark={s.revenue} />
        <StatCard tone="violet" label="Orders" value={t.orders} delta={d.orders} icon={ShoppingBag} spark={s.orders} />
        <StatCard tone="sky" label="Customers" value={t.customers.toLocaleString()} delta={d.customers} icon={Users} spark={s.customers} />
        <StatCard tone="rose" lowerIsBetter label="Out of stock" value={t.outOfStock} delta={d.outOfStock} icon={PackageX} spark={s.outOfStock} />
      </div>

      {/* Sales + status */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8"><SalesChart data={DATA.sales} /></div>
        <div className="xl:col-span-4"><OrderChart data={DATA.orderStatus} /></div>
      </div>

      {/* Orders + stock */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7"><RecentOrders orders={DATA.recentOrders} /></div>
        <div className="xl:col-span-5"><LowStockProducts items={DATA.lowStock} /></div>
      </div>

      {/* Breakdowns */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ProgressList
          title="Top"
          accent="categories"
          subtitle="Revenue by product category"
          items={DATA.topCategories}
          formatValue={formatCurrency}
        />
        <ProgressList
          title="Payment"
          accent="methods"
          subtitle="How customers pay"
          items={DATA.payments}
          formatValue={(v) => `${v} orders`}
        />
      </div>
    </div>
  );
}