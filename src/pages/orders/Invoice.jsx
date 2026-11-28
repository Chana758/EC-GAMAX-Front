import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Printer, ArrowLeft } from "lucide-react";
import orderApi from "../../api/orderApi";
import useShopSettings from "../../hooks/useShopSettings";
import { mapOrder } from "../../../utils/mapOrder";
import { formatCurrency } from "../../../utils/formatCurrency";

const PAY = { khqr: "KHQR (Bakong)", cod: "Cash on delivery", aba: "ABA PayWay" };
const PAY_STATUS = { paid: "Paid", partially_paid: "Partly paid", submitted: "Payment being checked", unpaid: "Not paid", refunded: "Refunded", overpaid: "Paid" };

// Printable invoice / receipt for one order. "Print" -> the browser can save it as a PDF.
const Invoice = () => {
  const { orderNumber } = useParams();
  const { settings } = useShopSettings();
  const contact = settings?.contact ?? {};
  const [order, setOrder] = useState(undefined); // undefined = loading, null = not found

  useEffect(() => {
    let alive = true;
    orderApi
      .get(orderNumber)
      .then((data) => alive && setOrder(mapOrder(data)))
      .catch(() => alive && setOrder(null));
    return () => {
      alive = false;
    };
  }, [orderNumber]);

  useEffect(() => {
    if (order) document.title = `Invoice ${order.orderNumber} | GAMMAX`;
  }, [order]);

  if (order === undefined) return <p className="py-20 text-center text-sm text-gray-400">Loading…</p>;
  if (order === null) return <p className="py-20 text-center text-sm text-gray-500">Order not found.</p>;

  const date = new Date(order.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const isPaid = ["paid", "overpaid"].includes(order.paymentStatus);

  return (
    <div className="bg-gray-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-3xl items-center justify-between px-4 print:hidden">
        <Link to={`/orders/${order.orderNumber}`} className="flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-orange-600">
          <ArrowLeft size={16} /> Back to order
        </Link>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-black">
          <Printer size={16} /> Print / Save as PDF
        </button>
      </div>

      <div className="mx-auto max-w-3xl bg-white p-8 shadow-sm sm:p-12 print:max-w-none print:p-0 print:shadow-none" data-no-translate>
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-gray-200 pb-6">
          <div>
            <p className="text-3xl font-black tracking-tight text-gray-900">GAM<span className="text-orange-600">MAX</span></p>
            <div className="mt-2 space-y-0.5 text-xs text-gray-500">
              {contact.address && <p>{contact.address}</p>}
              {contact.phone && <p>{contact.phone}</p>}
              {contact.email && <p>{contact.email}</p>}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-gray-900">{isPaid ? "RECEIPT" : "INVOICE"}</p>
            <p className="mt-1 text-sm text-gray-600">No. <b>{order.orderNumber}</b></p>
            <p className="text-sm text-gray-600">Date: {date}</p>
            {order.status === "cancelled" && <p className="mt-1 text-sm font-bold text-red-600">CANCELLED</p>}
          </div>
        </div>

        <div className="grid gap-6 border-b border-gray-200 py-6 text-sm sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-bold uppercase text-gray-400">Deliver to</p>
            <p className="font-bold text-gray-900">{order.address.fullName}</p>
            <p className="text-gray-600">{order.address.phone}</p>
            <p className="text-gray-600">{order.address.address}</p>
            <p className="text-gray-600">{order.address.province}</p>
          </div>
          <div className="sm:text-right">
            <p className="mb-1 text-xs font-bold uppercase text-gray-400">Payment</p>
            <p className="font-bold text-gray-900">{PAY[order.paymentMethod] ?? order.paymentMethod}</p>
            <p className="text-gray-600">{PAY_STATUS[order.paymentStatus] ?? order.paymentStatus}</p>
            {order.paidAt && <p className="text-gray-600">Paid on {new Date(order.paidAt).toLocaleDateString("en-GB")}</p>}
          </div>
        </div>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-400">
              <th className="pb-2 font-bold">Item</th>
              <th className="pb-2 text-right font-bold">Price</th>
              <th className="pb-2 text-right font-bold">Qty</th>
              <th className="pb-2 text-right font-bold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="py-3 pr-4">
                  <p className="font-semibold text-gray-900">{item.title || item.productName}</p>
                  {item.sku && <p className="text-xs text-gray-400">SKU {item.sku}</p>}
                </td>
                <td className="py-3 text-right tabular-nums">{formatCurrency(item.price)}</td>
                <td className="py-3 text-right tabular-nums">{item.quantity}</td>
                <td className="py-3 text-right font-semibold tabular-nums">{formatCurrency(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto mt-6 w-full max-w-xs space-y-1.5 text-sm">
          <Row label="Subtotal" value={formatCurrency(order.subtotal)} />
          {Number(order.discountAmount) > 0 && <Row label={`Discount${order.couponCode ? ` (${order.couponCode})` : ""}`} value={`−${formatCurrency(order.discountAmount)}`} />}
          <Row label="Delivery" value={Number(order.shippingFee) > 0 ? formatCurrency(order.shippingFee) : "Free"} />
          {Number(order.codFee) > 0 && <Row label="Cash on delivery fee" value={formatCurrency(order.codFee)} />}
          <div className="flex justify-between border-t border-gray-300 pt-2 text-base font-black text-gray-900">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
          {Number(order.amountPaid) > 0 && <Row label="Paid" value={formatCurrency(order.amountPaid)} />}
        </div>

        <p className="mt-10 border-t border-gray-200 pt-6 text-center text-xs text-gray-400">
          Thank you for shopping with GAMMAX. Keep this document as proof of purchase for warranty.
        </p>
      </div>
    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="flex justify-between text-gray-600">
    <span>{label}</span>
    <span className="tabular-nums">{value}</span>
  </div>
);

export default Invoice;
