import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Loader2, Phone, Mail, MapPin, Pencil, Check, Plus, Undo2, X,
  ArrowDownLeft, ArrowUpRight, ImageOff, ExternalLink, QrCode, PhoneCall,
  Package, Truck, CircleCheck, Ban, AlertTriangle, Clock, UserRound,
  Printer, FileText, PackageCheck, ShoppingBag, Send,
} from 'lucide-react';
import orderAdminApi from '../../api/orderAdminApi';
import { refreshOrderSummary } from '../../hooks/useOrderSummary';
import usePermission from '../../hooks/usePermission';
import useShopSettings from '../../hooks/useShopSettings';
import { StageBadge, PaymentBadge, CustomerAvatar, ActionMenu } from '../../components/admin/OrderBits';
import { formatDateTime, formatShort } from '../../components/admin/orderHelpers';
import { Modal, Field, inputCls, btnPrimary, btnGhost } from '../../components/admin/AdminUI';
import { apiError, fieldErrors } from '../../components/admin/adminHelpers';
import useFlash from '../../hooks/useFlash';
import {
  PERMISSION as P, PAYMENT_METHOD_LABEL, CHANNEL_LABEL, PAYMENT_PROVIDERS, DEFAULT_PROVIDER, STATUS_ACTION,
} from '../../../utils/adminConstants';
import { formatCurrency, formatKhr, formatPayment } from '../../../utils/formatCurrency';

// ====== STYLES ======
const card = 'rounded-2xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]';
const cardHead = 'flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4';
const cardTitle = 'text-lg font-black italic tracking-tight text-[#0B1020]';
const Accent = ({ children }) => <span className="text-[#E55300]">{children}</span>;
const label = 'text-[11px] font-bold uppercase tracking-wider text-slate-400';
const btnSm = 'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-all disabled:opacity-60';
const btnSmPrimary = `${btnSm} bg-[#E55300] text-white shadow-sm hover:bg-[#cc4a00]`;
const btnSmGhost = `${btnSm} border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50`;
const linkBtn = 'inline-flex items-center gap-1 text-xs font-bold text-[#E55300] hover:underline';

const providerLabel = (v) => PAYMENT_PROVIDERS.find((p) => p.value === v)?.label ?? v;
const round2 = (n) => Math.round(n * 100) / 100;
const DONE_MESSAGE = {
  confirmed: 'Order confirmed',
  processing: 'Packing started',
  shipped: 'Marked as shipped',
  delivered: 'Marked as delivered',
  cancelled: 'Order cancelled',
};
const LOCKED = ['shipped', 'delivered', 'cancelled']; // contact details can't change any more

export default function OrderDetailAdmin() {
  const { number } = useParams();
  const { hasPermission } = usePermission();
  const { settings } = useShopSettings();
  const [loaded, setLoaded] = useState(null);
  const [missing, setMissing] = useState(null);       // number that came back 404
  const [dialog, setDialog] = useState(null); // { kind: 'status', to } | { kind: 'payment' | 'refund' | 'contact' }
  const [flashNode, flash] = useFlash();

  useEffect(() => {
    let alive = true;
    orderAdminApi.get(number)
      .then((o) => alive && setLoaded(o))
      .catch((err) => {
        if (!alive) return;
        if (err?.response?.status === 404) setMissing(number);
        else flash(apiError(err), 'error');
      });
    return () => { alive = false; };
  }, [number, flash]);

  // Only show the order of this URL (not the previous one while the next loads)
  const order = loaded?.number === number ? loaded : null;
  const notFound = missing === number && !order;

  // After any change: show the fresh order and update the badge / bell
  const done = (fresh, message) => {
    setLoaded(fresh);
    setDialog(null);
    flash(message);
    refreshOrderSummary();
  };

  if (notFound) {
    return (
      <div className={`${card} mx-auto mt-10 max-w-md p-10 text-center`}>
        <p className="text-lg font-bold text-slate-900">Order {number} not found</p>
        <p className="mt-1 text-sm text-slate-500">Check the number, or search for it in the orders list.</p>
        <Link to="/admin/orders" className={`${btnPrimary} mt-6`}><ArrowLeft size={16} /> Back to orders</Link>
      </div>
    );
  }

  if (!order) {
    return <div className="grid place-items-center py-32"><Loader2 className="animate-spin text-[#E55300]" /></div>;
  }

  const can = {
    update: hasPermission(P.ORDER_UPDATE),
    record: hasPermission(P.PAYMENT_RECORD) && order.status !== 'cancelled',
    refund: hasPermission(P.PAYMENT_REFUND) && order.amount_paid > 0,
    editContact: hasPermission(P.ORDER_UPDATE) && !LOCKED.includes(order.status),
  };
  const open = {
    status: (to) => setDialog({ kind: 'status', to }),
    payment: () => setDialog({ kind: 'payment' }),
    refund: () => setDialog({ kind: 'refund' }),
    contact: () => setDialog({ kind: 'contact' }),
  };
  const canCancel = can.update && order.next_statuses.includes('cancelled');
  const print = (type) => window.open(`/admin/orders/print?type=${type}&numbers=${order.number}`, '_blank', 'noopener');

  return (
    <div className="space-y-6">
      {flashNode}

      {/* ===== Title + page actions ===== */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <Link to="/admin/orders" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-[#E55300]">
            <ArrowLeft size={16} /> All orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-black italic tracking-tight text-[#0B1020]"><Accent>#</Accent>{order.number}</h1>
            <StageBadge order={order} size="lg" />
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm text-slate-500">
            <span>{formatDateTime(order.created_at)}</span>
            <Dot /> <span>{CHANNEL_LABEL[order.channel] ?? order.channel}</span>
            <Dot /> <span>{order.fulfillment === 'pickup' ? 'Pick up at store' : 'Delivery'}</span>
            <Dot /> <span>{PAYMENT_METHOD_LABEL[order.payment_method] ?? order.payment_method}</span>
            {order.created_by && <><Dot /> <span>Entered by {order.created_by.name}</span></>}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ActionMenu
            label="Print"
            icon={Printer}
            items={[
              { label: 'Invoice', hint: 'For the customer, with prices', icon: FileText, onClick: () => print('invoice') },
              { label: 'Packing slip', hint: 'For packing and the courier', icon: PackageCheck, onClick: () => print('packing') },
            ]}
          />
          {canCancel && (
            <button
              onClick={() => open.status('cancelled')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <X size={16} /> Cancel order
            </button>
          )}
        </div>
      </div>

      {/* ===== Where the order is + what to do now ===== */}
      <section className={`${card} overflow-hidden`}>
        <Progress order={order} />
        <NextStep order={order} can={can} open={open} />
      </section>

      {/* ===== Details ===== */}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <ItemsCard order={order} />
          <PaymentCard order={order} can={can} open={open} />
          <TimelineCard order={order} />
        </div>
        <div className="space-y-6">
          <CustomerCard
            key={`c-${order.tracking_number ?? ''}`}
            order={order}
            can={can}
            open={open}
            onSaved={(o) => done(o, 'Tracking number saved')}
            onError={(m) => flash(m, 'error')}
          />
          <NotesCard
            key={`n-${order.admin_note ?? ''}`}
            order={order}
            canUpdate={can.update}
            onSaved={(o) => done(o, 'Note saved')}
            onError={(m) => flash(m, 'error')}
          />
        </div>
      </div>

      {dialog?.kind === 'status' && (
        <StatusDialog order={order} to={dialog.to} onClose={() => setDialog(null)} onDone={done} />
      )}
      {(dialog?.kind === 'payment' || dialog?.kind === 'refund') && (
        <MoneyDialog
          order={order}
          refund={dialog.kind === 'refund'}
          shopRate={settings?.khqr?.khr_per_usd}
          onClose={() => setDialog(null)}
          onDone={done}
        />
      )}
      {dialog?.kind === 'contact' && (
        <ContactDialog order={order} onClose={() => setDialog(null)} onDone={done} />
      )}
    </div>
  );
}

const Dot = () => <span className="text-slate-300">•</span>;

// ====== PROGRESS ======
// Placed → Paid (KHQR) / Confirmed (COD) → Packing → Shipped → Delivered
const COMPLETED = { pending: 1, pending_confirmation: 1, confirmed: 2, processing: 2, shipped: 4, delivered: 5 };

function Progress({ order: o }) {
  if (o.status === 'cancelled') {
    return (
      <div className="flex items-start gap-4 px-6 py-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600"><Ban size={20} /></span>
        <div className="min-w-0">
          <p className="font-bold text-slate-900">
            Cancelled{o.cancelled_by ? ` by ${o.cancelled_by}` : ''}
            <span className="ml-2 text-sm font-normal text-slate-400">{formatDateTime(o.cancelled_at)}</span>
          </p>
          <p className="mt-0.5 text-sm text-slate-600">{o.cancel_reason ? <>Reason: “{o.cancel_reason}”</> : 'No reason given.'}</p>
          <p className="text-xs text-slate-400">The items went back into stock.</p>
        </div>
      </div>
    );
  }

  const cod = o.payment_method === 'cod';
  const pickup = o.fulfillment === 'pickup';
  const completed = COMPLETED[o.status] ?? 0;
  const steps = [
    { label: 'Placed', at: o.created_at },
    cod
      ? { label: 'Confirmed', at: o.confirmed_at, wait: 'Call the customer' }
      : {
        label: 'Paid',
        at: o.paid_at ?? o.confirmed_at,
        wait: o.payment_submitted_at ? `Customer said paid ${formatShort(o.payment_submitted_at)}` : 'Waiting for transfer',
      },
    { label: 'Packing', wait: o.status === 'processing' ? 'In progress' : 'Next' },
    { label: pickup ? 'Picked up' : 'Shipped', at: o.shipped_at },
    { label: pickup ? 'Completed' : 'Delivered', at: o.delivered_at, wait: cod && !pickup ? 'Courier collects cash' : null },
  ];

  return (
    <ol className="grid grid-cols-5 px-2 pb-5 pt-6 sm:px-6">
      {steps.map((s, i) => {
        const isDone = i < completed;
        const isNow = i === completed;
        return (
          <li key={s.label} className="relative flex flex-col items-center px-1 text-center">
            {i > 0 && (
              <span className={`absolute right-1/2 top-[15px] h-0.5 w-full ${i <= completed ? 'bg-[#E55300]' : 'bg-slate-200'}`} />
            )}
            <span
              className={`relative z-10 grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-colors ${
                isDone
                  ? 'bg-[#E55300] text-white'
                  : isNow
                    ? 'border-2 border-[#E55300] bg-white text-[#E55300] ring-4 ring-orange-100'
                    : 'border-2 border-slate-200 bg-white text-slate-400'
              }`}
            >
              {isDone ? <Check size={15} strokeWidth={3} /> : i + 1}
            </span>
            <span className={`mt-2.5 text-[13px] font-bold ${isDone || isNow ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</span>
            <span className="mt-0.5 hidden min-h-4 text-xs text-slate-400 sm:block">
              {isDone && s.at ? formatShort(s.at) : isNow ? s.wait : ''}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// ====== WHAT TO DO NOW ======
function NextStep({ order: o, can, open }) {
  const ask = formatPayment(o.payment_amount ?? o.total, o.payment_currency ?? 'USD');
  const action = (to, text, primary = true) => can.update && o.next_statuses.includes(to) && (
    <button key={to} className={primary ? btnSmPrimary : btnSmGhost} onClick={() => open.status(to)}>{text}</button>
  );

  let step;
  switch (o.status) {
    case 'pending':
      step = o.payment_status === 'submitted'
        ? {
          tone: 'blue', icon: QrCode, title: 'Check the payment in the bank app',
          text: o.khqr_problems?.length
            ? <>Bakong: {o.khqr_problems[0].problem} Check the bank app, then record what really arrived.</>
            : <>Look for <b>{ask}</b>{o.payment_reference && <> with reference <b>{o.payment_reference}</b></>}. If it arrived, confirm it.</>,
          actions: [can.record && <button key="pay" className={btnSmGhost} onClick={open.payment}>Different amount</button>, action('confirmed', 'Confirm payment')],
        }
        : {
          tone: 'amber', icon: Clock, title: 'Waiting for the customer to pay',
          text: <>They transfer <b>{ask}</b> by KHQR{o.payment_due_at && <>. Cancelled automatically if unpaid by <b>{formatDateTime(o.payment_due_at)}</b></>}.</>,
          actions: [can.record && <button key="pay" className={btnSmGhost} onClick={open.payment}><Plus size={15} /> Record payment</button>, action('confirmed', 'Money arrived')],
        };
      break;
    case 'pending_confirmation':
      step = {
        tone: 'yellow', icon: PhoneCall, title: `Call ${o.shipping?.name ?? 'the customer'} to confirm`,
        text: <>Check the address and that they will pay <b>{formatCurrency(o.total)}</b> in cash on delivery.</>,
        actions: [
          o.shipping?.phone && <a key="call" href={`tel:${o.shipping.phone}`} className={btnSmGhost}><Phone size={15} /> {o.shipping.phone}</a>,
          action('confirmed', 'Confirm order'),
        ],
      };
      break;
    case 'confirmed':
      step = {
        tone: 'sky', icon: Package, title: 'Pack the order',
        text: <>Collect the items below and pack them for {o.fulfillment === 'pickup' ? 'pick up' : 'delivery'}.</>,
        actions: [action('shipped', 'Skip to shipped', false), action('processing', 'Start packing')],
      };
      break;
    case 'processing':
      step = {
        tone: 'indigo', icon: Truck, title: o.fulfillment === 'pickup' ? 'Wait for the customer to pick up' : 'Hand it to the courier',
        text: o.fulfillment === 'pickup' ? <>Mark it when the customer collects it.</> : <>Add the tracking number when you ship.</>,
        actions: [action('shipped', o.fulfillment === 'pickup' ? 'Picked up' : 'Mark shipped')],
      };
      break;
    case 'shipped':
      step = {
        tone: 'orange', icon: Truck, title: 'On the way',
        text: o.payment_method === 'cod' && o.balance_due > 0
          ? <>The courier collects <b>{formatCurrency(o.balance_due)}</b> in cash.</>
          : <>{o.tracking_number ? <>Tracking <b>{o.tracking_number}</b>. </> : null}Mark it delivered when the customer has it.</>,
        actions: [action('delivered', 'Mark delivered')],
      };
      break;
    case 'delivered':
      step = null; // the progress bar already shows it is done
      break;
    default:
      step = null;
  }

  // Money to give back wins over everything else
  if (o.payment_status === 'overpaid' || (o.status === 'cancelled' && o.amount_paid > 0)) {
    const back = o.status === 'cancelled' ? o.amount_paid : -o.balance_due;
    step = {
      tone: 'red', icon: AlertTriangle, title: `Refund ${formatCurrency(back)} to the customer`,
      text: o.status === 'cancelled'
        ? <>The order is cancelled but {formatCurrency(o.amount_paid)} was paid.</>
        : <>They paid {formatCurrency(o.amount_paid)} for a {formatCurrency(o.total)} order.</>,
      actions: [can.refund && <button key="refund" className={btnSmPrimary} onClick={open.refund}><Undo2 size={15} /> Refund</button>],
    };
  }

  if (!step) return null;
  const tones = {
    blue: 'bg-blue-50/70 text-blue-600', amber: 'bg-amber-50/70 text-amber-600', yellow: 'bg-yellow-50/70 text-yellow-700',
    sky: 'bg-sky-50/70 text-sky-600', indigo: 'bg-indigo-50/70 text-indigo-600', orange: 'bg-orange-50/70 text-[#E55300]',
    emerald: 'bg-emerald-50/70 text-emerald-600', red: 'bg-red-50/70 text-red-600',
  };
  const Icon = step.icon;
  const actions = step.actions.filter(Boolean);

  return (
    <div className={`flex flex-wrap items-center gap-4 border-t border-slate-100 px-6 py-4 ${tones[step.tone].split(' ')[0]}`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white shadow-sm ${tones[step.tone].split(' ')[1]}`}>
        <Icon size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={label}>{step.kicker ?? 'Next step'}</p>
        <p className="font-bold text-slate-900">{step.title}</p>
        <p className="text-sm text-slate-600">{step.text}</p>
      </div>
      {actions.length > 0 && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

// ====== ITEMS ======
function ItemsCard({ order: o }) {
  const row = (name, value, cls = 'text-slate-600') => (
    <div className={`flex justify-between gap-4 ${cls}`}><span>{name}</span><span className="tabular-nums">{value}</span></div>
  );

  return (
    <section className={card}>
      <div className={cardHead}>
        <h2 className={cardTitle}>Order <Accent>items</Accent></h2>
        <span className="text-sm text-slate-400">{o.item_count} {o.item_count === 1 ? 'item' : 'items'}</span>
      </div>
      <ul className="divide-y divide-slate-100">
        {o.items.map((item) => {
          const specs = item.config && typeof item.config === 'object' ? Object.values(item.config).filter(Boolean) : [];
          return (
            <li key={item.id} className="flex items-center gap-4 px-6 py-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                {item.image_url ? <img src={item.image_url} alt="" className="h-full w-full object-contain p-1" /> : <ImageOff size={18} className="text-slate-300" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <span className="truncate">{item.product_name}</span>
                  {item.product_slug && (
                    <a href={`/product/${item.product_slug}`} target="_blank" rel="noreferrer" className="shrink-0 text-slate-300 hover:text-[#E55300]" title="Open in store">
                      <ExternalLink size={13} />
                    </a>
                  )}
                </p>
                <p className="truncate text-sm text-slate-500">{specs.length ? specs.join(' · ') : item.variant_title}</p>
                {item.sku && <p className="mt-0.5 text-xs text-slate-400">SKU {item.sku}</p>}
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm text-slate-500 tabular-nums">{formatCurrency(item.unit_price)} × {item.quantity}</p>
                <p className="font-bold text-slate-900 tabular-nums">{formatCurrency(item.line_total)}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="space-y-2 border-t border-slate-100 px-6 py-4 text-sm">
        {row('Subtotal', formatCurrency(o.subtotal))}
        {o.discount > 0 && row(o.coupon_code ? `Discount (${o.coupon_code})` : 'Discount', `−${formatCurrency(o.discount)}`, 'text-emerald-600')}
        {o.coupon_code && !(o.discount > 0) && row(`Code ${o.coupon_code}`, 'Free delivery', 'text-emerald-600')}
        {row(o.fulfillment === 'pickup' ? 'Pick up' : 'Delivery', o.shipping_fee > 0 ? formatCurrency(o.shipping_fee) : 'Free')}
        {o.cod_fee > 0 && row('COD fee', formatCurrency(o.cod_fee))}
        <div className="flex justify-between gap-4 border-t border-dashed border-slate-200 pt-3 text-base font-extrabold text-slate-900">
          <span>Total</span><span className="tabular-nums">{formatCurrency(o.total)}</span>
        </div>
      </div>
    </section>
  );
}

// ====== PAYMENT ======
function PaymentCard({ order: o, can, open }) {
  const payments = o.payments ?? [];
  const balance = o.balance_due;
  const cancelled = o.status === 'cancelled';
  const refundDue = o.payment_status === 'overpaid' || (cancelled && o.amount_paid > 0);
  const khqrAsk = o.payment_method !== 'cod' && o.payment_amount && !cancelled && o.amount_paid < o.total;

  return (
    <section className={card}>
      <div className={cardHead}>
        <div className="flex items-center gap-3">
          <h2 className={cardTitle}>Payment <Accent>history</Accent></h2>
          <PaymentBadge status={o.payment_status} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* The one that is due now is filled in colour */}
          {can.refund && (
            <button
              className={refundDue ? `${btnSm} bg-red-600 text-white shadow-sm hover:bg-red-700` : `${btnSmGhost} hover:!border-red-200 hover:!bg-red-50 hover:!text-red-600`}
              onClick={open.refund}
              title="Give money back (admin only)"
            >
              <Undo2 size={15} /> Refund
            </button>
          )}
          {can.record && (
            <button
              className={balance > 0 ? btnSmPrimary : btnSmGhost}
              onClick={open.payment}
              title={balance > 0 ? 'Money received for this order' : 'e.g. the customer paid twice'}
            >
              <Plus size={15} /> Record payment
            </button>
          )}
        </div>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-3 divide-x divide-slate-100">
        <Stat name="Order total" value={formatCurrency(o.total)} />
        <Stat name="Paid" value={formatCurrency(o.amount_paid)} cls="text-emerald-600" />
        {cancelled
          ? <Stat name="Balance" value={o.amount_paid > 0 ? `Refund ${formatCurrency(o.amount_paid)}` : 'Nothing due'} cls={o.amount_paid > 0 ? 'text-red-600' : 'text-slate-400'} />
          : <>
            {balance > 0 && <Stat name="To collect" value={formatCurrency(balance)} cls="text-amber-600" />}
            {balance < 0 && <Stat name="Overpaid" value={formatCurrency(-balance)} cls="text-red-600" />}
            {balance === 0 && <Stat name="Balance" value="Settled" cls="text-emerald-600" />}
          </>}
      </div>

      {khqrAsk && (
        <p className="border-t border-slate-100 bg-slate-50/60 px-6 py-3 text-sm text-slate-500">
          KHQR amount asked: <b className="text-slate-700">{formatPayment(o.payment_amount, o.payment_currency)}</b>
          {o.payment_currency === 'KHR' && o.payment_exchange_rate && <> (rate {Number(o.payment_exchange_rate).toLocaleString('en-US')} ៛ = $1)</>}
          {o.payment_reference && <> · customer’s reference <b className="text-slate-700">{o.payment_reference}</b></>}
        </p>
      )}

      {payments.length > 0 && (
        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {payments.map((p) => {
            const refund = p.type === 'refund';
            return (
              <li key={p.id} className="flex items-start gap-4 px-6 py-4">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${refund ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  {refund ? <ArrowUpRight size={17} /> : <ArrowDownLeft size={17} />}
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold text-slate-900">
                    {refund ? 'Refund' : 'Received'} · {PAYMENT_METHOD_LABEL[p.method] ?? p.method}
                    <span className="font-normal text-slate-400"> via {providerLabel(p.provider)}</span>
                  </p>
                  <div className="mt-0.5 space-y-0.5 text-xs text-slate-500">
                    {p.reference && <p>Ref <span className="font-semibold text-slate-700">{p.reference}</span></p>}
                    {(p.payer_name || p.payer_account) && <p>{refund ? 'To' : 'From'} {[p.payer_name, p.payer_account].filter(Boolean).join(' · ')}</p>}
                    {p.note && <p className="italic">“{p.note}”</p>}
                    <p className="text-slate-400">
                      {formatDateTime(p.created_at)}
                      {p.recorded_by ? <> · {p.recorded_by.name}</> : p.source !== 'staff' && <> · {p.source}</>}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`font-bold tabular-nums ${refund ? 'text-red-600' : 'text-emerald-600'}`}>
                    {refund ? '−' : '+'}{formatCurrency(p.amount)}
                  </p>
                  {p.currency === 'KHR' && (
                    <p className="text-xs text-slate-400 tabular-nums">{formatKhr(p.amount_received)} @ {Number(p.exchange_rate).toLocaleString('en-US')}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const Stat = ({ name, value, cls = 'text-slate-900' }) => (
  <div className="px-6 py-4">
    <p className={label}>{name}</p>
    <p className={`mt-1 text-xl font-black italic tracking-tight tabular-nums ${cls}`}>{value}</p>
  </div>
);

// ====== TIMELINE ======
// Everything that happened, newest first (from the order's dates and its payment rows)
function TimelineCard({ order: o }) {
  const events = [
    { at: o.created_at, icon: ShoppingBag, tone: 'bg-slate-100 text-slate-500', title: 'Order placed', text: `${CHANNEL_LABEL[o.channel] ?? o.channel} · ${PAYMENT_METHOD_LABEL[o.payment_method] ?? o.payment_method}` },
    o.payment_submitted_at && { at: o.payment_submitted_at, icon: Send, tone: 'bg-blue-50 text-blue-600', title: 'Customer said they paid', text: o.payment_reference ? `Reference ${o.payment_reference}` : null },
    ...(o.payments ?? []).map((p) => ({
      at: p.created_at,
      icon: p.type === 'refund' ? ArrowUpRight : ArrowDownLeft,
      tone: p.type === 'refund' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600',
      title: `${p.type === 'refund' ? 'Refunded' : 'Payment received'} ${formatCurrency(p.amount)}`,
      text: [PAYMENT_METHOD_LABEL[p.method] ?? p.method, p.recorded_by?.name].filter(Boolean).join(' · '),
    })),
    o.confirmed_at && { at: o.confirmed_at, icon: CircleCheck, tone: 'bg-sky-50 text-sky-600', title: 'Order confirmed' },
    o.shipped_at && { at: o.shipped_at, icon: Truck, tone: 'bg-orange-50 text-[#E55300]', title: o.fulfillment === 'pickup' ? 'Picked up' : 'Shipped', text: o.tracking_number ? `Tracking ${o.tracking_number}` : null },
    o.delivered_at && { at: o.delivered_at, icon: PackageCheck, tone: 'bg-emerald-50 text-emerald-600', title: 'Delivered' },
    o.cancelled_at && { at: o.cancelled_at, icon: Ban, tone: 'bg-red-50 text-red-600', title: `Cancelled${o.cancelled_by ? ` by ${o.cancelled_by}` : ''}`, text: o.cancel_reason },
  ].filter(Boolean).sort((a, b) => new Date(b.at) - new Date(a.at));

  return (
    <section className={card}>
      <div className={cardHead}><h2 className={cardTitle}>Time<Accent>line</Accent></h2></div>
      <ol className="px-6 py-5">
        {events.map((e, i) => {
          const Icon = e.icon;
          return (
            <li key={`${e.title}-${e.at}`} className="relative flex gap-4 pb-5 last:pb-0">
              {i < events.length - 1 && <span className="absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-px bg-slate-200" />}
              <span className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full ${e.tone}`}><Icon size={16} /></span>
              <div className="min-w-0 flex-1 pt-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-sm font-semibold text-slate-900">{e.title}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(e.at)}</p>
                </div>
                {e.text && <p className="mt-0.5 text-xs text-slate-500">{e.text}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ====== CUSTOMER + DELIVERY ======
function CustomerCard({ order: o, can, open, onSaved, onError }) {
  const s = o.shipping ?? {};
  const pickup = o.fulfillment === 'pickup';
  const account = o.customer;
  const summary = o.customer_summary;
  const [editing, setEditing] = useState(false);
  const [tracking, setTracking] = useState(o.tracking_number ?? '');
  const [busy, setBusy] = useState(false);
  const name = s.name || account?.name || 'Walk-in customer';

  const save = async () => {
    setBusy(true);
    try {
      onSaved(await orderAdminApi.update(o.number, { tracking_number: tracking.trim() || null }));
    } catch (err) {
      onError(apiError(err));
      setBusy(false);
    }
  };

  return (
    <section className={card}>
      <div className={cardHead}>
        <h2 className={cardTitle}>Customer <Accent>details</Accent></h2>
        {can.editContact && <button className={linkBtn} onClick={open.contact}><Pencil size={12} /> Edit</button>}
      </div>

      {/* Who */}
      <div className="px-6 py-5">
        <div className="flex items-center gap-3">
          <CustomerAvatar name={name} size="h-11 w-11 text-sm" />
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-slate-900">{name}</p>
            {summary && (
              summary.orders <= 1
                ? <span className="mt-0.5 inline-flex rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">New customer</span>
                : (
                  <Link to={`/admin/orders?search=${encodeURIComponent(summary.search)}`} className="text-xs text-slate-500 hover:text-[#E55300]">
                    <b className="text-slate-700">{summary.orders} orders</b> · {formatCurrency(summary.spent)} paid · <span className="font-semibold text-[#E55300]">View</span>
                  </Link>
                )
            )}
          </div>
        </div>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          {s.phone && (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2.5"><Phone size={15} className="text-slate-400" /><span className="font-semibold text-slate-800">{s.phone}</span></span>
              <a href={`tel:${s.phone}`} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
                <PhoneCall size={12} /> Call
              </a>
            </div>
          )}
          {s.email && (
            <a href={`mailto:${s.email}`} className="flex items-center gap-2.5 hover:text-[#E55300]">
              <Mail size={15} className="text-slate-400" /><span className="truncate">{s.email}</span>
            </a>
          )}
        </div>
      </div>

      {/* Where */}
      <div className="border-t border-slate-100 px-6 py-5 text-sm">
        <p className={label}>{pickup ? 'Pick up' : 'Ship to'}</p>
        {pickup ? (
          <p className="mt-1.5 text-slate-600">The customer collects the order at the store.</p>
        ) : (
          <div className="mt-1.5 flex gap-2.5 text-slate-700">
            <MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" />
            <div>
              <p>{s.address}</p>
              <p className="font-semibold">{s.province}</p>
              {(s.map_url || (s.latitude != null && s.longitude != null)) && (
                <a
                  href={s.map_url ?? `https://www.google.com/maps/search/?api=1&query=${s.latitude},${s.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700 hover:bg-sky-100"
                >
                  <MapPin size={12} /> Open pin on map <ExternalLink size={11} />
                </a>
              )}
              {o.delivery_days && <p className="text-xs text-slate-400">Usually arrives in {o.delivery_days} days</p>}
            </div>
          </div>
        )}

        {!pickup && (o.status !== 'cancelled' || o.tracking_number) && (
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className={label}>Tracking number</p>
              {can.update && o.status !== 'cancelled' && !editing && (
                <button className={linkBtn} onClick={() => setEditing(true)}>
                  <Pencil size={12} /> {o.tracking_number ? 'Edit' : 'Add'}
                </button>
              )}
            </div>
            {editing ? (
              <div className="mt-1.5 flex gap-2">
                <input className={`${inputCls} !py-2`} value={tracking} maxLength={100} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. VET-123456" autoFocus />
                <button className={btnSmPrimary} onClick={save} disabled={busy} aria-label="Save tracking number">
                  {busy ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                </button>
                <button className={btnSmGhost} onClick={() => { setEditing(false); setTracking(o.tracking_number ?? ''); }} aria-label="Cancel">
                  <X size={15} />
                </button>
              </div>
            ) : (
              <p className={`mt-1 ${o.tracking_number ? 'font-semibold text-slate-900' : 'text-slate-400'}`}>{o.tracking_number || 'Not added yet'}</p>
            )}
          </div>
        )}
      </div>

      {/* The account that placed it, when it isn't the person receiving it */}
      {account && account.name !== s.name && (
        <div className="flex items-center gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-3.5 text-xs text-slate-500">
          <UserRound size={15} className="shrink-0 text-slate-400" />
          <p className="min-w-0 truncate">
            Ordered from account <span className="font-semibold text-slate-700">{account.name}</span>
            {account.email && <> · {account.email}</>}
          </p>
        </div>
      )}
    </section>
  );
}

// ====== EDIT CUSTOMER & ADDRESS ======
function ContactDialog({ order: o, onClose, onDone }) {
  const s = o.shipping ?? {};
  const [form, setForm] = useState({ ship_name: s.name ?? '', ship_phone: s.phone ?? '', ship_email: s.email ?? '', ship_address: s.address ?? '' });
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setGeneral('');
    try {
      onDone(await orderAdminApi.update(o.number, form), 'Customer details saved');
    } catch (err) {
      const fe = fieldErrors(err);
      setErrors(fe);
      if (!Object.keys(fe).length) setGeneral(apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title="Edit customer & address" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Name" error={errors.ship_name}>
            <input className={inputCls} value={form.ship_name} maxLength={100} onChange={set('ship_name')} required />
          </Field>
          <Field label="Phone" error={errors.ship_phone}>
            <input className={inputCls} value={form.ship_phone} maxLength={20} onChange={set('ship_phone')} required placeholder="012 345 678" />
          </Field>
        </div>
        <Field label="Email" error={errors.ship_email}>
          <input type="email" className={inputCls} value={form.ship_email} maxLength={255} onChange={set('ship_email')} placeholder="Optional" />
        </Field>
        {o.fulfillment !== 'pickup' && (
          <Field label="Address" error={errors.ship_address} hint={`Province: ${s.province}. It sets the delivery fee, so it can't change here.`}>
            <textarea className={`${inputCls} min-h-20`} value={form.ship_address} maxLength={500} onChange={set('ship_address')} required />
          </Field>
        )}
        {general && <p className="text-sm font-medium text-red-600">{general}</p>}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" className={btnGhost} onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className={btnPrimary} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} Save
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ====== NOTES ======
function NotesCard({ order: o, canUpdate, onSaved, onError }) {
  const [note, setNote] = useState(o.admin_note ?? '');
  const [busy, setBusy] = useState(false);
  const changed = (note.trim() || null) !== (o.admin_note || null);

  const save = async () => {
    setBusy(true);
    try {
      onSaved(await orderAdminApi.update(o.number, { admin_note: note.trim() || null }));
    } catch (err) {
      onError(apiError(err));
      setBusy(false);
    }
  };

  return (
    <section className={card}>
      <div className={cardHead}><h2 className={cardTitle}>Order <Accent>notes</Accent></h2></div>
      <div className="space-y-5 px-6 py-5">
        <div>
          <p className={label}>From the customer</p>
          {o.note
            ? <p className="mt-1.5 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">{o.note}</p>
            : <p className="mt-1.5 text-sm text-slate-400">No note.</p>}
        </div>
        <div>
          <p className={label}>Staff only</p>
          <textarea
            className={`${inputCls} mt-1.5 min-h-20 resize-y`}
            value={note}
            maxLength={1000}
            disabled={!canUpdate}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Only staff can see this. e.g. Deliver after 5pm"
          />
          {canUpdate && changed && (
            <div className="mt-2 flex justify-end gap-2">
              <button className={btnSmGhost} onClick={() => setNote(o.admin_note ?? '')} disabled={busy}>Discard</button>
              <button className={btnSmPrimary} onClick={save} disabled={busy}>
                {busy && <Loader2 size={15} className="animate-spin" />} Save note
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ====== CHANGE STATUS ======
function StatusDialog({ order, to, onClose, onDone }) {
  const o = order;
  const [reason, setReason] = useState('');
  const [tracking, setTracking] = useState(o.tracking_number ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const cancelling = to === 'cancelled';
  const confirmPayment = to === 'confirmed' && o.status === 'pending' && o.balance_due > 0;
  const collectCod = to === 'delivered' && o.payment_method === 'cod' && o.balance_due > 0;

  const title = confirmPayment ? 'Confirm payment received' : STATUS_ACTION[to] ?? to;

  const submit = async () => {
    if (cancelling && !reason.trim()) { setError('Write why the order is cancelled.'); return; }
    setBusy(true); setError('');
    try {
      const body = { status: to };
      if (cancelling) body.cancel_reason = reason.trim();
      if (to === 'shipped' && o.fulfillment !== 'pickup') body.tracking_number = tracking.trim() || null;
      onDone(await orderAdminApi.update(o.number, body), DONE_MESSAGE[to] ?? 'Order updated');
    } catch (err) {
      setError(apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose} width="max-w-md">
      <div className="space-y-4 text-sm text-slate-600">
        {confirmPayment && (
          <p>
            Only confirm after you see <b>{formatPayment(o.payment_amount ?? o.balance_due, o.payment_currency ?? 'USD')}</b> arrive in
            the bank app. This records the payment and moves the order to packing.
          </p>
        )}
        {to === 'confirmed' && o.status === 'pending_confirmation' && <p>The customer agreed on the phone. The order moves to packing.</p>}
        {to === 'confirmed' && o.status === 'pending' && !confirmPayment && <p>The money is already recorded. The order moves to packing.</p>}
        {to === 'processing' && <p>Start packing this order.</p>}
        {to === 'shipped' && (
          o.fulfillment === 'pickup'
            ? <p>The customer collected the order at the store.</p>
            : (
              <Field label="Tracking number" hint="Optional. The customer sees it on their order page.">
                <input className={inputCls} value={tracking} maxLength={100} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. VET-123456" />
              </Field>
            )
        )}
        {to === 'delivered' && (
          collectCod
            ? <p>The courier collected the cash. This records <b>{formatCurrency(o.balance_due)}</b> paid on delivery.</p>
            : <p>The customer received the order.</p>
        )}
        {cancelling && (
          <>
            <p>The items go back into stock. This can’t be undone.</p>
            {o.amount_paid > 0 && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-red-700">
                {formatCurrency(o.amount_paid)} was already paid. After cancelling, record the refund.
              </p>
            )}
            <Field label="Reason">
              <textarea className={`${inputCls} min-h-20`} value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Customer changed their mind" autoFocus />
            </Field>
          </>
        )}
        {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button className={btnGhost} onClick={onClose} disabled={busy}>Back</button>
        <button
          className={cancelling ? 'inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60' : btnPrimary}
          onClick={submit}
          disabled={busy}
        >
          {busy && <Loader2 size={16} className="animate-spin" />}
          {title}
        </button>
      </div>
    </Modal>
  );
}

// ====== RECORD PAYMENT / REFUND ======
function MoneyDialog({ order, refund, shopRate, onClose, onDone }) {
  const o = order;
  const rateDefault = o.payment_exchange_rate || shopRate || '';
  const usdDefault = refund
    ? (o.balance_due < 0 ? -o.balance_due : o.status === 'cancelled' ? o.amount_paid : '')
    : (o.balance_due > 0 ? o.balance_due : '');
  // KHQR asked in riel and nothing paid yet: the exact riel amount the customer was shown
  const rielDefault = !refund && o.payment_currency === 'KHR' && o.amount_paid <= 0 && o.payment_amount
    ? o.payment_amount
    : usdDefault && rateDefault ? Math.ceil((usdDefault * rateDefault) / 100) * 100 : '';

  const [form, setForm] = useState({
    method: o.payment_method in PAYMENT_METHOD_LABEL ? o.payment_method : 'cash',
    currency: o.payment_currency === 'KHR' && !refund ? 'KHR' : 'USD',
    amount: usdDefault === '' ? '' : String(round2(usdDefault)),
    amount_received: rielDefault === '' ? '' : String(rielDefault),
    exchange_rate: rateDefault === '' ? '' : String(rateDefault),
    provider: DEFAULT_PROVIDER[o.payment_method] ?? 'shop',
    reference: '',
    payer_name: '',
    payer_account: '',
    note: '',
  });
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setMethod = (e) => {
    const method = e.target.value;
    setForm((f) => ({ ...f, method, provider: DEFAULT_PROVIDER[method] ?? f.provider }));
  };

  const khr = form.currency === 'KHR';
  const usd = khr
    ? (Number(form.amount_received) > 0 && Number(form.exchange_rate) > 0 ? round2(Number(form.amount_received) / Number(form.exchange_rate)) : 0)
    : Number(form.amount) || 0;
  const paidAfter = round2(o.amount_paid + (refund ? -usd : usd));
  const balanceAfter = round2(o.total - paidAfter);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErrors({}); setGeneral('');
    const body = {
      method: form.method,
      currency: form.currency,
      provider: form.provider || undefined,
      reference: form.reference.trim() || undefined,
      payer_name: form.payer_name.trim() || undefined,
      payer_account: form.payer_account.trim() || undefined,
      note: form.note.trim() || undefined,
      ...(khr
        ? { amount_received: form.amount_received, exchange_rate: form.exchange_rate || undefined }
        : { amount: form.amount }),
    };
    try {
      const fresh = refund
        ? await orderAdminApi.refund(o.number, body)
        : await orderAdminApi.recordPayment(o.number, body);
      onDone(fresh, refund ? 'Refund recorded' : 'Payment recorded');
    } catch (err) {
      const fe = fieldErrors(err);
      // the server reports a too-big refund on "amount" even when riel was typed
      if (khr && fe.amount && !fe.amount_received) fe.amount_received = fe.amount;
      setErrors(fe);
      if (Object.keys(fe).length === 0) setGeneral(apiError(err));
      setBusy(false);
    }
  };

  return (
    <Modal title={refund ? 'Refund money' : 'Record payment'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3 text-sm">
          <div><p className="text-xs text-slate-400">Order total</p><p className="font-bold text-slate-800">{formatCurrency(o.total)}</p></div>
          <div><p className="text-xs text-slate-400">Paid so far</p><p className="font-bold text-slate-800">{formatCurrency(o.amount_paid)}</p></div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Method" error={errors.method}>
            <select className={inputCls} value={form.method} onChange={setMethod}>
              {Object.entries(PAYMENT_METHOD_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <div>
            <span id="money-currency" className="mb-1.5 block text-sm font-semibold text-slate-700">Currency</span>
            <div role="radiogroup" aria-labelledby="money-currency" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {['USD', 'KHR'].map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={form.currency === c}
                  onClick={() => setForm((f) => ({ ...f, currency: c }))}
                  className={`rounded-lg py-2 text-sm font-bold transition-colors ${form.currency === c ? 'bg-white text-[#E55300] shadow-xs' : 'text-slate-500'}`}
                >
                  {c === 'USD' ? '$ USD' : '៛ Riel'}
                </button>
              ))}
            </div>
            {errors.currency && <span className="mt-1 block text-xs font-medium text-red-600">{errors.currency}</span>}
          </div>
        </div>

        {khr ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Amount in riel" error={errors.amount_received}>
              <input type="number" min="100" step="100" className={inputCls} value={form.amount_received} onChange={set('amount_received')} required />
            </Field>
            <Field label="Rate (riel per $1)" error={errors.exchange_rate} hint={usd > 0 ? `= ${formatCurrency(usd)}` : 'The rate used for this money'}>
              <input type="number" min="1000" max="10000" step="1" className={inputCls} value={form.exchange_rate} onChange={set('exchange_rate')} required />
            </Field>
          </div>
        ) : (
          <Field label="Amount in dollars" error={errors.amount}>
            <input type="number" min="0.01" step="0.01" className={inputCls} value={form.amount} onChange={set('amount')} required />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="Issued by" error={errors.provider}>
            <select className={inputCls} value={form.provider} onChange={set('provider')}>
              {PAYMENT_PROVIDERS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </Field>
          <Field label="Transaction / receipt no." error={errors.reference} hint="Each one can be recorded only once">
            <input className={`${inputCls} font-mono`} value={form.reference} maxLength={100} onChange={set('reference')} placeholder="Optional" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label={refund ? 'Paid to (name)' : 'Paid by (name)'} error={errors.payer_name}>
            <input className={inputCls} value={form.payer_name} maxLength={150} onChange={set('payer_name')} placeholder="Optional" />
          </Field>
          <Field label={refund ? 'To account / phone' : 'From account / phone'} error={errors.payer_account}>
            <input className={inputCls} value={form.payer_account} maxLength={150} onChange={set('payer_account')} placeholder="Optional" />
          </Field>
        </div>
        {!refund && <p className="-mt-2 text-xs text-slate-400">The payer can be someone else (family, company). It doesn’t change who owns the order.</p>}

        <Field label={refund ? 'Reason' : 'Note'} error={errors.note}>
          <textarea
            className={`${inputCls} min-h-16`}
            value={form.note}
            maxLength={500}
            onChange={set('note')}
            required={refund}
            placeholder={refund ? 'e.g. Customer paid twice' : 'Optional'}
          />
        </Field>

        {usd > 0 && (
          <p className={`rounded-xl px-3 py-2 text-sm ${balanceAfter < 0 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>
            After this: paid {formatCurrency(paidAfter)} ·{' '}
            {balanceAfter > 0 ? <>still to collect {formatCurrency(balanceAfter)}</> : balanceAfter < 0 ? <>overpaid {formatCurrency(-balanceAfter)}</> : <>fully paid</>}
          </p>
        )}
        {general && <p className="text-sm font-medium text-red-600">{general}</p>}

        <div className="flex justify-end gap-3 pt-1">
          <button type="button" className={btnGhost} onClick={onClose} disabled={busy}>Cancel</button>
          <button type="submit" className={btnPrimary} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />}
            {refund ? 'Record refund' : 'Record payment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
