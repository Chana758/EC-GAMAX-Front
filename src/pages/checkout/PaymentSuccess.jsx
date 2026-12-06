import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, FileText, Package, ShoppingBag, ArrowRight } from "lucide-react";
import orderApi from "../../api/orderApi";
import { mapOrder } from "../../../utils/mapOrder";
import { formatCurrency, formatPayment } from "../../../utils/formatCurrency";
import Button from "../../components/common/Button";

const PaymentSuccess = () => {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState(undefined);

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

  if (order === undefined) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#fbfbfb] px-6">
        <p className="text-sm font-bold text-gray-400 animate-pulse">Loading your order...</p>
      </div>
    );
  }

  if (order === null) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 bg-[#fbfbfb] px-6 text-center">
        <p className="font-bold text-gray-500">Order not found.</p>
        <Link to="/orders">
          <Button variant="outline">My Orders</Button>
        </Link>
      </div>
    );
  }

  const paidDisplay =
    order.paymentAmount && order.paymentCurrency
      ? formatPayment(order.paymentAmount, order.paymentCurrency)
      : formatCurrency(order.total);

  return (
    <div className="min-h-screen bg-[#fbfbfb] py-12 px-6 md:px-20">
      <div className="max-w-2xl mx-auto bg-white rounded-[2.5rem] p-8 md:p-12 border border-gray-100 shadow-sm text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center ring-8 ring-emerald-50/50">
          <CheckCircle2 size={42} strokeWidth={2.5} />
        </div>

        <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-widest mb-3">
          Payment Confirmed
        </span>

        <h1 className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter text-gray-900">
          Payment Successful!
        </h1>
        <p className="mt-3 text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
          Thank you! We have received your KHQR payment and are preparing your order.
        </p>

        <div className="mt-8 p-6 rounded-3xl bg-gray-50 border border-gray-100 text-left space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-bold text-xs uppercase tracking-wider">Order Number</span>
            <span className="font-black text-gray-900">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-bold text-xs uppercase tracking-wider">Customer</span>
            <span className="font-bold text-gray-800">{order.address?.fullName}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-bold text-xs uppercase tracking-wider">Payment Method</span>
            <span className="font-bold text-gray-800 uppercase">KHQR (Bakong)</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-bold text-xs uppercase tracking-wider">Status</span>
            <span className="font-bold text-emerald-600">Paid</span>
          </div>
          <div className="pt-3 border-t border-gray-200/70 flex justify-between items-center">
            <span className="text-gray-500 font-black text-xs uppercase tracking-wider">Amount Paid</span>
            <span className="text-xl font-black text-orange-600 italic">{paidDisplay}</span>
          </div>
        </div>

        <p className="mt-8 text-xs font-bold uppercase tracking-widest text-gray-400">
          Where would you like to go next?
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link to={`/orders/${order.orderNumber}`} className="w-full">
            <Button variant="primary" icon={Package} iconPosition="left" className="w-full justify-center">
              View Order Details
            </Button>
          </Link>

          <Link to={`/orders/${order.orderNumber}/invoice`} className="w-full">
            <Button variant="outline" icon={FileText} iconPosition="left" className="w-full justify-center">
              View Invoice
            </Button>
          </Link>
        </div>

        <div className="mt-4">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-orange-600 py-3 transition-colors"
          >
            <ShoppingBag size={14} />
            <span>Continue Shopping</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;