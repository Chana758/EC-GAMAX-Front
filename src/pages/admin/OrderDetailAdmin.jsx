import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, Loader2, Phone, Mail, MapPin, User, Truck, Pencil, Save, Plus, Undo2,
  ArrowDownLeft, ArrowUpRight, AlertTriangle, Info, ImageOff, ExternalLink, Store,
} from 'lucide-react';
import orderAdminApi from '../../api/orderAdminApi';
import { refreshOrderSummary } from '../../hooks/useOrderSummary';
import usePermission from '../../hooks/usePermission';
import useShopSettings from '../../hooks/useShopSettings';
import { StatusBadge, PaymentBadge, formatDateTime } from '../../components/admin/OrderBits';
import {
  Modal, Field, useFlash, inputCls, btnPrimary, btnGhost, iconAction, apiError, fieldErrors,
} from '../../components/admin/AdminUI';
import {
  PERMISSION as P, PAYMENT_METHOD_LABEL, CHANNEL_LABEL, PAYMENT_PROVIDERS, DEFAULT_PROVIDER, STATUS_ACTION,
} from '../../../utils/adminConstants';
import { formatCurrency, formatKhr, formatPayment } from '../../../utils/formatCurrency';

const card = 'rounded-3xl border border-slate-200 bg-white shadow-xs';
const providerLabel = (v) => PAYMENT_PROVIDERS.find((p) => p.value === v)?.label ?? v;
const round2 = (n) => Math.round(n * 100) / 100;
const DONE_MESSAGE = {
  confirmed: 'Order confirmed',
  processing: 'Packing started',
  shipped: 'Marked as shipped',
  delivered: 'Marked as delivered',
  cancelled: 'Order cancelled',
};

export default function OrderDetailAdmin() {
  const { number } = useParams();
  const { hasPermission } = usePermission();
  const { settings } = useShopSettings();
  const [loaded, setLoaded] = useState(null);
  const [missing, setMissing] = useState(null);       // number that came back 404
  const [dialog, setDialog] = useState(null); // { kind: 'status', to } | { kind: 'payment' } | { kind: 'refund' }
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
      <div className={`${card} mx-auto max-w-lg p-10 text-center`}>
        <p className="text-lg font-bold text-slate-800">Order {number} not found</p>
        <p className="mt-1 text-sm text-slate-500">Check the number, or search for it in the orders list.</p>
        <Link to="/admin/orders" className={`${btnPrimary} mt-6`}><ArrowLeft size={16} /> Back to orders</Link>
      </div>
    );
  }

  if (!order) {
    return <div className="grid place-items-center py-24"><Loader2 className="animate-spin text-[#E55300]" /></div>;
  }

  const canUpdate = hasPermission(P.ORDER_UPDATE);
  const canRecord = hasPermission(P.PAYMENT_RECORD);
  const canRefund = hasPermission(P.PAYMENT_REFUND) && order.amount_paid > 0;
  const forward = order.next_statuses.filter((s) => s !== 'cancelled');
  const canCancel = order.next_statuses.includes('cancelled');

  return (
    <div className="space-y-6">
      {flashNode}

      {/* Title + actions */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link to="/admin/orders" className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-[#E55300]">
            <ArrowLeft size={16} /> Orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-extrabold text-slate-900">{order.number}</h1>
            <StatusBadge status={order.status} />
            <PaymentBadge status={order.payment_status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {formatDateTime(order.created_at)} · {CHANNEL_LABEL[order.channel] ?? order.channel}
            {' · '}{order.fulfillment === 'pickup' ? 'Pick up at store' : 'Delivery'}
            {' · '}{PAYMENT_METHOD_LABEL[order.payment_method] ?? order.payment_method}
            {order.created_by && <> · entered by {order.created_by.name}</>}
          </p>
        </div>

        {canUpdate && (forward.length > 0 || canCancel) && (
          <div className="flex flex-wrap gap-2">
            {canCancel && (
              <button
                className={`${btnGhost} hover:!border-red-300 hover:!text-red-600`}
                onClick={() => setDialog({ kind: 'status', to: 'cancelled' })}
              >
                Cancel order
              </button>
            )}
            {forward.map((to, i) => (
              <button
                key={to}
                className={i === 0 ? btnPrimary : btnGhost}
                onClick={() => setDialog({ kind: 'status', to })}
              >
                {to === 'confirmed' && order.status === 'pending' ? 'Confirm payment' : STATUS_ACTION[to] ?? to}
              </button>
            ))}
          </div>
        )}
      </div>

      <AttentionBanner
        order={order}
        onRefund={canRefund ? () => setDialog({ kind: 'refund' }) : null}
        onRecord={canRecord ? () => setDialog({ kind: 'payment' }) : null}
      />

      <div className="grid gap-6 xl:grid-cols-3">
        {/* LEFT: items, money */}
        <div className="space-y-6 xl:col-span-2">
          <ItemsCard order={order} />
          <PaymentsCard
            order={order}
            onRecord={canRecord && order.status !== 'cancelled' ? () => setDialog({ kind: 'payment' }) : null}
            onRefund={canRefund ? () => setDialog({ kind: 'refund' }) : null}
          />
        </div>

        {/* RIGHT: people, delivery, notes, history */}
        <div className="space-y-6">
          <CustomerCard order={order} />
          <DeliveryCard key={`t-${order.tracking_number ?? ''}`} order={order} canUpdate={canUpdate} onSaved={(o) => done(o, 'Tracking number saved')} onError={(m) => flash(m, 'error')} />
          <NotesCard key={`n-${order.admin_note ?? ''}`} order={order} canUpdate={canUpdate} onSaved={(o) => done(o, 'Note saved')} onError={(m) => flash(m, 'error')} />
          <HistoryCard order={order} />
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
    </div>
  );
}

// ====== WHAT TO DO NEXT ======
function AttentionBanner({ order, onRefund, onRecord }) {
  const o = order;
  const held = o.amount_paid;
  let tone = 'border-amber-200 bg-amber-50 text-amber-800';
  let text = null;
  let action = null;

  if (o.payment_status === 'overpaid') {
    tone = 'border-red-200 bg-red-50 text-red-800';
    text = <>Customer paid <b>{formatCurrency(held)}</b> for a <b>{formatCurrency(o.total)}</b> order. Give back <b>{formatCurrency(-o.balance_due)}</b>.</>;
    action = onRefund && <button className={btnGhost} onClick={onRefund}><Undo2 size={16} /> Refund</button>;
  } else if (o.status === 'cancelled' && held > 0) {
    tone = 'border-red-200 bg-red-50 text-red-800';
    text = <>This order is cancelled but <b>{formatCurrency(held)}</b> is still held. Refund it to the customer.</>;
    action = onRefund && <button className={btnGhost} onClick={onRefund}><Undo2 size={16} /> Refund</button>;
  } else if (o.status === 'pending' && o.payment_status === 'submitted') {
    tone = 'border-blue-200 bg-blue-50 text-blue-800';
    text = (
      <>
        Customer says they paid{o.payment_submitted_at && <> at {formatDateTime(o.payment_submitted_at)}</>}.
        Check the bank app for <b>{formatPayment(o.payment_amount ?? o.total, o.payment_currency ?? 'USD')}</b>
        {o.payment_reference && <> (ref <b className="font-mono">{o.payment_reference}</b>)</>}, then press <b>Confirm payment</b>.
      </>
    );
  } else if (o.status === 'pending') {
    text = (
      <>
        Waiting for the KHQR payment of <b>{formatPayment(o.payment_amount ?? o.total, o.payment_currency ?? 'USD')}</b>.
        {o.payment_due_at && <> Cancelled automatically if unpaid by {formatDateTime(o.payment_due_at)}.</>}
      </>
    );
  } else if (o.status === 'pending_confirmation') {
    tone = 'border-yellow-200 bg-yellow-50 text-yellow-800';
    text = (
      <>
        Call <b>{o.shipping?.name}</b> at{' '}
        <a href={`tel:${o.shipping?.phone}`} className="font-bold underline">{o.shipping?.phone}</a>{' '}
        to confirm the order before packing. They pay <b>{formatCurrency(o.total)}</b> on delivery.
      </>
    );
  } else if (o.payment_status === 'partially_paid' && o.status !== 'cancelled') {
    text = <>Still to collect: <b>{formatCurrency(o.balance_due)}</b> (paid {formatCurrency(held)} of {formatCurrency(o.total)}).</>;
    action = onRecord && <button className={btnGhost} onClick={onRecord}><Plus size={16} /> Record payment</button>;
  }

  if (!text) return null;
  const Icon = tone.includes('red') ? AlertTriangle : Info;

  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${tone}`}>
      <Icon size={18} className="shrink-0" />
      <p className="min-w-0 flex-1">{text}</p>
      {action}
    </div>
  );
}

// ====== ITEMS + TOTALS ======
function ItemsCard({ order }) {
  const o = order;
  const row = (label, value, cls = 'text-slate-600') => (
    <div className={`flex justify-between gap-4 ${cls}`}><span>{label}</span><span>{value}</span></div>
  );

  return (
    <section className={card}>
      <h2 className="border-b border-slate-100 px-5 py-4 text-base font-bold text-slate-800">
        Items <span className="font-medium text-slate-400">({o.item_count})</span>
      </h2>
      <ul className="divide-y divide-slate-100">
        {o.items.map((item) => (
          <li key={item.id} className="flex gap-4 px-5 py-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-slate-50">
              {item.image_url ? <img src={item.image_url} alt="" className="h-full w-full object-contain" /> : <ImageOff size={18} className="text-slate-300" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-800">
                {item.product_name}
                {item.product_slug && (
                  <a href={`/product/${item.product_slug}`} target="_blank" rel="noreferrer" className="ml-1.5 inline-block text-slate-300 hover:text-[#E55300]" title="Open in store">
                    <ExternalLink size={13} />
                  </a>
                )}
              </p>
              {item.variant_title && <p className="text-sm text-slate-500">{item.variant_title}</p>}
              {item.config && typeof item.config === 'object' && Object.keys(item.config).length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {Object.entries(item.config).map(([k, v]) => (
                    <span key={k} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">{k}: {String(v)}</span>
                  ))}
                </div>
              )}
              {item.sku && <p className="mt-1 font-mono text-[11px] text-slate-400">SKU {item.sku}</p>}
            </div>
            <div className="shrink-0 text-right text-sm">
              <p className="font-bold text-slate-800">{formatCurrency(item.line_total)}</p>
              <p className="text-slate-400">{item.quantity} × {formatCurrency(item.unit_price)}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="space-y-1.5 border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-sm">
        {row('Subtotal', formatCurrency(o.subtotal))}
        {o.discount > 0 && row('Discount', `−${formatCurrency(o.discount)}`, 'text-emerald-600')}
        {row('Delivery', o.shipping_fee > 0 ? formatCurrency(o.shipping_fee) : 'Free')}
        {o.cod_fee > 0 && row('COD fee', formatCurrency(o.cod_fee))}
        {row('Total', formatCurrency(o.total), 'pt-1 text-base font-extrabold text-slate-900')}
        {row('Paid', formatCurrency(o.amount_paid), 'font-semibold text-emerald-700')}
        {o.balance_due > 0 && row('Still to collect', formatCurrency(o.balance_due), 'font-bold text-amber-700')}
        {o.balance_due < 0 && row('Overpaid (to refund)', formatCurrency(-o.balance_due), 'font-bold text-red-600')}
      </div>
    </section>
  );
}

// ====== PAYMENTS AND REFUNDS ======
function PaymentsCard({ order, onRecord, onRefund }) {
  const payments = order.payments ?? [];
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-bold text-slate-800">Payments</h2>
        <div className="flex gap-2">
          {onRefund && <button className={btnGhost} onClick={onRefund}><Undo2 size={16} /> Refund</button>}
          {onRecord && <button className={btnPrimary} onClick={onRecord}><Plus size={16} /> Record payment</button>}
        </div>
      </div>

      {payments.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-400">No money recorded yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {payments.map((p) => {
            const refund = p.type === 'refund';
            return (
              <li key={p.id} className="flex gap-4 px-5 py-4">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${refund ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  {refund ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                </span>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold text-slate-800">
                    {refund ? 'Refund' : 'Payment'} · {PAYMENT_METHOD_LABEL[p.method] ?? p.method}
                    <span className="font-normal text-slate-400"> · {providerLabel(p.provider)}</span>
                  </p>
                  {p.reference && <p className="font-mono text-xs text-slate-500">Ref {p.reference}</p>}
                  {(p.payer_name || p.payer_account) && (
                    <p className="text-xs text-slate-500">
                      {refund ? 'To' : 'From'} {[p.payer_name, p.payer_account].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {p.note && <p className="mt-0.5 text-xs italic text-slate-500">“{p.note}”</p>}
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatDateTime(p.created_at)}
                    {p.recorded_by ? <> · by {p.recorded_by.name}</> : p.source !== 'staff' && <> · {p.source}</>}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`font-extrabold ${refund ? 'text-red-600' : 'text-emerald-700'}`}>
                    {refund ? '−' : '+'}{formatCurrency(p.amount)}
                  </p>
                  {p.currency === 'KHR' && (
                    <p className="text-xs text-slate-400">{formatKhr(p.amount_received)} @ {Number(p.exchange_rate).toLocaleString('en-US')}</p>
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

// ====== CUSTOMER ======
function CustomerCard({ order }) {
  const c = order.customer;
  return (
    <section className={`${card} p-5`}>
      <h2 className="mb-3 text-base font-bold text-slate-800">Customer account</h2>
      {c ? (
        <div className="space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2 font-semibold text-slate-800"><User size={15} className="text-slate-400" />{c.name}</p>
          {c.email && <p className="flex items-center gap-2"><Mail size={15} className="text-slate-400" /><a href={`mailto:${c.email}`} className="truncate hover:text-[#E55300]">{c.email}</a></p>}
          {c.phone && <p className="flex items-center gap-2"><Phone size={15} className="text-slate-400" /><a href={`tel:${c.phone}`} className="hover:text-[#E55300]">{c.phone}</a></p>}
        </div>
      ) : (
        <p className="text-sm text-slate-500">Walk-in customer (no account).</p>
      )}
    </section>
  );
}

// ====== DELIVERY + TRACKING ======
function DeliveryCard({ order, canUpdate, onSaved, onError }) {
  const s = order.shipping ?? {};
  const pickup = order.fulfillment === 'pickup';
  const [editing, setEditing] = useState(false);
  const [tracking, setTracking] = useState(order.tracking_number ?? '');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      onSaved(await orderAdminApi.update(order.number, { tracking_number: tracking.trim() || null }));
      setEditing(false);
    } catch (err) {
      onError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`${card} p-5`}>
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-800">
        {pickup ? <><Store size={17} /> Pick up at store</> : <><Truck size={17} /> Delivery</>}
      </h2>
      <div className="space-y-1.5 text-sm text-slate-600">
        <p className="flex items-center gap-2 font-semibold text-slate-800"><User size={15} className="text-slate-400" />{s.name}</p>
        {s.phone && <p className="flex items-center gap-2"><Phone size={15} className="text-slate-400" /><a href={`tel:${s.phone}`} className="font-semibold hover:text-[#E55300]">{s.phone}</a></p>}
        {s.email && <p className="flex items-center gap-2"><Mail size={15} className="text-slate-400" /><span className="truncate">{s.email}</span></p>}
        {!pickup && (s.address || s.province) && (
          <p className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-slate-400" /><span>{[s.address, s.province].filter(Boolean).join(', ')}</span></p>
        )}
        {!pickup && order.delivery_days && <p className="pl-6 text-xs text-slate-400">Usually {order.delivery_days} days</p>}
      </div>

      {!pickup && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-400">Tracking number</p>
          {editing ? (
            <div className="flex gap-2">
              <input className={inputCls} value={tracking} maxLength={100} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. VET-123456" autoFocus />
              <button className={iconAction} onClick={save} disabled={busy} aria-label="Save tracking number">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className={`font-mono text-sm ${order.tracking_number ? 'text-slate-800' : 'text-slate-400'}`}>{order.tracking_number || 'Not added'}</span>
              {canUpdate && order.status !== 'cancelled' && (
                <button className={iconAction} onClick={() => setEditing(true)} aria-label="Edit tracking number"><Pencil size={15} /></button>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ====== NOTES ======
function NotesCard({ order, canUpdate, onSaved, onError }) {
  const [note, setNote] = useState(order.admin_note ?? '');
  const [busy, setBusy] = useState(false);
  const changed = (note.trim() || null) !== (order.admin_note || null);

  const save = async () => {
    setBusy(true);
    try {
      onSaved(await orderAdminApi.update(order.number, { admin_note: note.trim() || null }));
    } catch (err) {
      onError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`${card} space-y-4 p-5`}>
      <div>
        <h2 className="mb-1.5 text-base font-bold text-slate-800">Customer note</h2>
        <p className={`text-sm ${order.note ? 'text-slate-600' : 'text-slate-400'}`}>{order.note || 'No note.'}</p>
      </div>
      <div>
        <h2 className="mb-1.5 text-base font-bold text-slate-800">Staff note <span className="text-xs font-medium text-slate-400">(customers can’t see this)</span></h2>
        <textarea
          className={`${inputCls} min-h-24`}
          value={note}
          maxLength={1000}
          disabled={!canUpdate}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Customer asked to deliver after 5pm"
        />
        {canUpdate && changed && (
          <button className={`${btnPrimary} mt-2`} onClick={save} disabled={busy}>
            {busy && <Loader2 size={16} className="animate-spin" />} Save note
          </button>
        )}
      </div>
    </section>
  );
}

// ====== HISTORY ======
function HistoryCard({ order }) {
  const o = order;
  const steps = [
    ['Order placed', o.created_at],
    ['Customer said paid', o.payment_submitted_at],
    ['Confirmed', o.confirmed_at],
    ['Fully paid', o.paid_at],
    ['Shipped', o.shipped_at],
    ['Delivered', o.delivered_at],
    ['Cancelled' + (o.cancelled_by ? ` by ${o.cancelled_by}` : ''), o.cancelled_at],
  ].filter(([, at]) => at)
    .sort((a, b) => new Date(a[1]) - new Date(b[1]));

  return (
    <section className={`${card} p-5`}>
      <h2 className="mb-3 text-base font-bold text-slate-800">History</h2>
      <ol className="relative space-y-3 border-l-2 border-slate-100 pl-4">
        {steps.map(([label, at]) => (
          <li key={label} className="relative">
            <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#E55300] ring-4 ring-white" />
            <p className="text-sm font-semibold text-slate-700">{label}</p>
            <p className="text-xs text-slate-400">{formatDateTime(at)}</p>
          </li>
        ))}
      </ol>
      {o.cancel_reason && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">Reason: {o.cancel_reason}</p>}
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
