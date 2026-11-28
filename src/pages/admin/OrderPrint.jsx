import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Printer, Loader2 } from 'lucide-react';
import orderAdminApi from '../../api/orderAdminApi';
import { apiError } from '../../components/admin/adminHelpers';
import { formatDateTime } from '../../components/admin/orderHelpers';
import { ADMIN_PAYMENT_STATUS, PAYMENT_METHOD_LABEL, SHOP_INFO } from '../../../utils/adminConstants';
import { formatCurrency } from '../../../utils/formatCurrency';

// /admin/orders/print?type=invoice|packing&numbers=GMX-1,GMX-2
// One page per order, opens the print dialog by itself. Outside the admin layout (no sidebar).
export default function OrderPrint() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') === 'packing' ? 'packing' : 'invoice';
  const key = params.get('numbers') ?? '';
  const [result, setResult] = useState({ key: null, orders: [], error: '' });

  useEffect(() => {
    let alive = true;
    const numbers = key.split(',').map((n) => n.trim()).filter(Boolean).slice(0, 50);
    Promise.all(numbers.map((n) => orderAdminApi.get(n)))
      .then((orders) => {
        if (!alive) return;
        setResult({ key, orders, error: '' });
        if (orders.length) setTimeout(() => window.print(), 500);
      })
      .catch((err) => alive && setResult({ key, orders: [], error: apiError(err) }));
    return () => { alive = false; };
  }, [key]);

  const loading = result.key !== key;
  const title = type === 'invoice' ? 'Invoice' : 'Packing slip';

  return (
    <div className="min-h-screen bg-slate-100 font-[Roboto,system-ui,sans-serif] text-slate-800 print:bg-white">
      {/* Toolbar (not printed) */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-6 py-3 print:hidden">
        <div className="flex items-center gap-4">
          <Link
            to={result.orders.length === 1 ? `/admin/orders/${result.orders[0].number}` : '/admin/orders'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#E55300]"
          >
            <ArrowLeft size={16} /> Back
          </Link>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            {[['invoice', 'Invoice'], ['packing', 'Packing slip']].map(([value, text]) => (
              <button
                key={value}
                onClick={() => setParams((p) => { const n = new URLSearchParams(p); n.set('type', value); return n; })}
                className={`rounded-lg px-3 py-1.5 text-sm font-bold ${type === value ? 'bg-white text-[#E55300] shadow-xs' : 'text-slate-500'}`}
              >
                {text}
              </button>
            ))}
          </div>
          <span className="text-sm text-slate-400">{result.orders.length} {result.orders.length === 1 ? 'order' : 'orders'}</span>
        </div>
        <button
          onClick={() => window.print()}
          disabled={!result.orders.length}
          className="inline-flex items-center gap-2 rounded-xl bg-[#E55300] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#cc4a00] disabled:opacity-50"
        >
          <Printer size={16} /> Print {title.toLowerCase()}
        </button>
      </div>

      {loading && <div className="grid place-items-center py-32"><Loader2 className="animate-spin text-[#E55300]" /></div>}
      {!loading && result.error && <p className="py-32 text-center text-sm font-semibold text-red-600">{result.error}</p>}

      {!loading && result.orders.map((o) => (
        <article
          key={o.number}
          className="mx-auto my-6 w-full max-w-[210mm] bg-white p-12 shadow-sm print:my-0 print:max-w-none print:p-0 print:shadow-none print:[break-after:page] last:print:[break-after:auto]"
        >
          {type === 'invoice' ? <Invoice o={o} /> : <PackingSlip o={o} />}
        </article>
      ))}
    </div>
  );
}

// ====== SHARED ======
function ShopHeader({ title, o }) {
  const lines = [SHOP_INFO.address, SHOP_INFO.phone, SHOP_INFO.email, SHOP_INFO.website].filter(Boolean);
  return (
    <header className="flex items-start justify-between gap-6 border-b-2 border-[#0B1020] pb-6">
      <div>
        <p className="text-3xl font-black italic tracking-tight text-[#0B1020]">
          {SHOP_INFO.name.slice(0, 3)}<span className="text-[#E55300]">{SHOP_INFO.name.slice(3)}</span>
        </p>
        {lines.map((l) => <p key={l} className="text-xs text-slate-500">{l}</p>)}
      </div>
      <div className="text-right">
        <p className="text-2xl font-black uppercase tracking-wider text-[#0B1020]">{title}</p>
        <p className="mt-1 text-sm font-bold">#{o.number}</p>
        <p className="text-xs text-slate-500">{formatDateTime(o.created_at)}</p>
      </div>
    </header>
  );
}

function Address({ heading, o }) {
  const s = o.shipping ?? {};
  return (
    <div>
      <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{heading}</p>
      <p className="font-bold text-slate-900">{s.name}</p>
      <p className="text-sm">{s.phone}</p>
      {s.email && <p className="text-sm text-slate-600">{s.email}</p>}
      {o.fulfillment === 'pickup'
        ? <p className="text-sm text-slate-600">Pick up at the store</p>
        : <p className="text-sm text-slate-600">{s.address}, {s.province}</p>}
    </div>
  );
}

// ====== INVOICE ======
function Invoice({ o }) {
  const row = (name, value, cls = '') => (
    <div className={`flex justify-between gap-6 py-1 ${cls}`}><span>{name}</span><span className="tabular-nums">{value}</span></div>
  );
  return (
    <div className="text-sm">
      <ShopHeader title="Invoice" o={o} />

      <div className="mt-6 grid grid-cols-2 gap-8">
        <Address heading="Bill to" o={o} />
        <div className="text-right">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Payment</p>
          <p className="font-bold">{PAYMENT_METHOD_LABEL[o.payment_method] ?? o.payment_method}</p>
          <p className="text-slate-600">{ADMIN_PAYMENT_STATUS[o.payment_status]?.label ?? o.payment_status}</p>
        </div>
      </div>

      <table className="mt-8 w-full text-left">
        <thead>
          <tr className="border-b border-slate-300 text-[11px] uppercase tracking-wider text-slate-500">
            <th className="py-2 pr-2">#</th>
            <th className="py-2">Item</th>
            <th className="py-2 text-center">Qty</th>
            <th className="py-2 text-right">Unit price</th>
            <th className="py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {o.items.map((item, i) => (
            <tr key={item.id} className="border-b border-slate-100 align-top">
              <td className="py-3 pr-2 text-slate-400">{i + 1}</td>
              <td className="py-3">
                <p className="font-semibold">{item.product_name}</p>
                {item.variant_title && <p className="text-xs text-slate-500">{item.variant_title}</p>}
                {item.sku && <p className="text-xs text-slate-400">SKU {item.sku}</p>}
              </td>
              <td className="py-3 text-center">{item.quantity}</td>
              <td className="py-3 text-right tabular-nums">{formatCurrency(item.unit_price)}</td>
              <td className="py-3 text-right font-semibold tabular-nums">{formatCurrency(item.line_total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="ml-auto mt-4 w-72">
        {row('Subtotal', formatCurrency(o.subtotal))}
        {o.discount > 0 && row(o.coupon_code ? `Discount (${o.coupon_code})` : 'Discount', `−${formatCurrency(o.discount)}`)}
        {row(o.fulfillment === 'pickup' ? 'Pick up' : 'Delivery', o.shipping_fee > 0 ? formatCurrency(o.shipping_fee) : 'Free')}
        {o.cod_fee > 0 && row('COD fee', formatCurrency(o.cod_fee))}
        {row('Total', formatCurrency(o.total), 'mt-1 border-t-2 border-[#0B1020] pt-2 text-base font-black')}
        {row('Paid', formatCurrency(o.amount_paid), 'text-slate-600')}
        {o.balance_due > 0 && row('Balance due', formatCurrency(o.balance_due), 'font-bold')}
        {o.balance_due < 0 && row('To refund', formatCurrency(-o.balance_due), 'font-bold')}
      </div>

      {(o.payments ?? []).length > 0 && (
        <div className="mt-8">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">Payments</p>
          {o.payments.map((p) => (
            <p key={p.id} className="text-xs text-slate-600">
              {formatDateTime(p.created_at)} · {p.type === 'refund' ? 'Refund' : 'Received'} · {PAYMENT_METHOD_LABEL[p.method] ?? p.method}
              {p.reference && <> · Ref {p.reference}</>} · <b>{p.type === 'refund' ? '−' : ''}{formatCurrency(p.amount)}</b>
            </p>
          ))}
        </div>
      )}

      <p className="mt-12 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
        Thank you for shopping with {SHOP_INFO.name}.
      </p>
    </div>
  );
}

// ====== PACKING SLIP (no prices) ======
function PackingSlip({ o }) {
  const collect = o.payment_method === 'cod' && o.balance_due > 0;
  return (
    <div className="text-sm">
      <ShopHeader title="Packing slip" o={o} />

      <div className="mt-6 grid grid-cols-2 gap-8">
        <div className="rounded-xl border-2 border-[#0B1020] p-4">
          <Address heading={o.fulfillment === 'pickup' ? 'Customer' : 'Ship to'} o={o} />
        </div>
        <div className="space-y-3">
          {collect ? (
            <div className="rounded-xl bg-[#0B1020] p-4 text-white print:border-2 print:border-[#0B1020] print:bg-white print:text-[#0B1020]">
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Cash on delivery: collect</p>
              <p className="text-3xl font-black">{formatCurrency(o.balance_due)}</p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-300 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Payment</p>
              <p className="text-lg font-black">{o.balance_due > 0 ? `Collect ${formatCurrency(o.balance_due)}` : 'Paid, collect nothing'}</p>
            </div>
          )}
          {o.tracking_number && <p className="text-xs">Tracking: <b>{o.tracking_number}</b></p>}
        </div>
      </div>

      <table className="mt-8 w-full text-left">
        <thead>
          <tr className="border-b border-slate-300 text-[11px] uppercase tracking-wider text-slate-500">
            <th className="w-10 py-2">✓</th>
            <th className="py-2">Item</th>
            <th className="py-2">SKU</th>
            <th className="py-2 text-center">Qty</th>
          </tr>
        </thead>
        <tbody>
          {o.items.map((item) => (
            <tr key={item.id} className="border-b border-slate-100">
              <td className="py-3"><span className="inline-block h-4 w-4 rounded border-2 border-slate-400" /></td>
              <td className="py-3">
                <p className="font-semibold">{item.product_name}</p>
                {item.variant_title && <p className="text-xs text-slate-500">{item.variant_title}</p>}
              </td>
              <td className="py-3 text-xs">{item.sku}</td>
              <td className="py-3 text-center text-lg font-black">{item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-right text-xs text-slate-500">{o.item_count} {o.item_count === 1 ? 'item' : 'items'} in total</p>

      {o.note && (
        <div className="mt-6 rounded-xl border border-dashed border-slate-400 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Customer note</p>
          <p className="mt-1">{o.note}</p>
        </div>
      )}

      <div className="mt-12 grid grid-cols-2 gap-8 text-xs text-slate-500">
        <p className="border-t border-slate-300 pt-2">Packed by</p>
        <p className="border-t border-slate-300 pt-2">Received by (customer)</p>
      </div>
    </div>
  );
}
