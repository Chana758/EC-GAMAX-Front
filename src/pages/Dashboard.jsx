import {
  DollarSign, ShoppingBag, Users, PackageX,
  CalendarDays, Tag, CreditCard, QrCode, Banknote,
} from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import SalesChart from '../components/dashboard/SalesChart';
import OrderChart from '../components/dashboard/OrderChart';
import RecentOrders from '../components/dashboard/RecentOrders';
import LowStockProducts from '../components/dashboard/LowStockProducts';
import ProgressList from '../components/dashboard/ProgressList';
import Skeleton from '../components/common/Skeleton';
import useDashboard from '../hooks/useDashboard';
import usePermission from '../hooks/usePermission';
import { formatCurrency } from '../../utils/formatCurrency';
import getErrorMessage from '../../utils/getErrorMessage';
import { PERMISSION as P } from '../../utils/adminConstants';

// Colours for the "Top categories" bars, in rank order
const CATEGORY_COLORS = ['#E55300', '#7C3AED', '#0EA5E9', '#10B981'];

// How each payment method looks in the "Payment methods" list
const PAYMENT_LOOK = {
  khqr: { label: 'KHQR', color: '#7C3AED', icon: QrCode },
  cod: { label: 'Cash on delivery', color: '#10B981', icon: Banknote },
};

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <Skeleton className="h-12 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}

export default function Dashboard() {
  const { data, error, isLoading } = useDashboard();
  const { hasPermission } = usePermission();

  if (isLoading) return <DashboardSkeleton />;

  if (error) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
        <p className="font-bold text-red-600">Could not load the dashboard.</p>
        <p className="mt-1 text-sm text-red-500">{getErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm hover:text-[#E55300]"
        >
          Try again
        </button>
      </div>
    );
  }

  // Money cards and charts are for admins. The API sends the answer, so it cannot be faked in the browser.
  const showMoney = data.can_see_money ?? hasPermission(P.REPORT);

  const t = data.totals;

  // API rows -> the shape ProgressList wants: { label, value, color, icon }
  const topCategories = (data.top_categories ?? []).map((c, i) => ({
    label: c.name,
    value: c.sales,
    color: CATEGORY_COLORS[i % CATEGORY_COLORS.length],
    icon: Tag,
  }));
  const payments = (data.payment_methods ?? []).map((m) => ({
    ...(PAYMENT_LOOK[m.method] ?? { label: m.method, color: '#64748B', icon: CreditCard }),
    value: m.orders,
  }));

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black italic tracking-tight text-[#0B1020]">
            Dash<span className="text-[#E55300]">board</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {showMoney ? 'Today’s sales, orders and stock at a glance.' : 'Today’s orders and stock at a glance.'}
          </p>
        </div>

        <span className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:inline-flex">
          <CalendarDays size={16} className="text-[#E55300]" />
          {today}
        </span>
      </div>

      {/* KPI cards. delta={null}: no "vs last month" yet, the note is shown instead */}
      <div className={`grid gap-4 sm:grid-cols-2 ${showMoney ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>
        {showMoney && (
          <StatCard
            highlight
            label="Revenue"
            value={formatCurrency(t.revenue ?? 0)}
            delta={null}
            note="Received this month"
            icon={DollarSign}
            spark={(data.sales?.week ?? []).map((d) => d.revenue)}
          />
        )}
        <StatCard tone="violet" label="Orders" value={t.orders} delta={null} note="This month" icon={ShoppingBag} />
        <StatCard tone="sky" label="Customers" value={t.customers.toLocaleString()} delta={null} note="All time" icon={Users} />
        <StatCard tone="rose" label="Out of stock" value={t.out_of_stock} delta={null} note="Variants right now" icon={PackageX} />
      </div>

      {/* Sales + status */}
      <div className="grid gap-6 xl:grid-cols-12">
        {showMoney && data.sales && (
          <div className="xl:col-span-8"><SalesChart data={data.sales} /></div>
        )}
        <div className={showMoney ? 'xl:col-span-4' : 'xl:col-span-12'}>
          <OrderChart data={data.order_status} />
        </div>
      </div>

      {/* Orders + stock */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7"><RecentOrders orders={data.recent_orders} /></div>
        <div className="xl:col-span-5"><LowStockProducts items={data.low_stock} /></div>
      </div>

      {/* Breakdowns */}
      <div className={`grid gap-6 ${showMoney ? 'lg:grid-cols-2' : ''}`}>
        {showMoney && (
          <ProgressList
            title="Top"
            accent="categories"
            subtitle="Sales by category this month"
            items={topCategories}
            formatValue={formatCurrency}
          />
        )}
        <ProgressList
          title="Payment"
          accent="methods"
          subtitle="How customers pay this month"
          items={payments}
          formatValue={(v) => `${v} ${v === 1 ? 'order' : 'orders'}`}
        />
      </div>
    </div>
  );
}