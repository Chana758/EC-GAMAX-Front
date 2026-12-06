import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle2, PhoneCall, Clock } from "lucide-react";
import orderApi from "../../api/orderApi";
import { mapOrder } from "../../../utils/mapOrder";
import { formatCurrency, formatPayment } from "../../../utils/formatCurrency";
import KhqrPayment from "../../components/checkout/KhqrPayment";
import Button from "../../components/common/Button";

const OrderSuccess = () => {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | missing

  useEffect(() => {
    let alive = true;
    orderApi
      .get(orderNumber)
      .then((data) => {
        if (!alive) return;
        setOrder(mapOrder(data));
        setStatus("ready");
      })
      .catch(() => alive && setStatus("missing"));
    return () => {
      alive = false;
    };
  }, [orderNumber]);

  useEffect(() => {
    if (order && order.paymentMethod !== "cod" && order.paymentStatus === "paid") {
      navigate(`/payment-success/${order.orderNumber}`, { replace: true });
    }
  }, [order, navigate]);

  if (status === "loading") {
    return <div className="min-h-[70vh] flex items-center justify-center font-bold text-gray-400">Loading your order...</div>;
  }

  if (status === "missing") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="font-bold text-gray-500 mb-6">Order not found.</p>
        <Button variant="primary" onClick={() => navigate("/orders")}>
          My Orders
        </Button>
      </div>
    );
  }

  const buttons = (
    <div className="flex gap-4 justify-center">
      <Button variant="primary" onClick={() => navigate("/")}>
        Continue Shopping
      </Button>
      <Button variant="outline" onClick={() => navigate(`/orders/${order.orderNumber}`)}>
        View Order
      </Button>
    </div>
  );

  // KHQR: the order is saved, now the customer pays
  if (order.awaitsPayment) {
    return (
      <div className="max-w-md mx-auto px-4 py-10">
        <div className="text-center mb-6">
          <CheckCircle2 size={40} className="text-green-500 mx-auto mb-3" />
          <h1 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900">Order Placed!</h1>
          <p className="text-sm text-gray-500">
            Order <b className="text-gray-800">{order.orderNumber}</b> · one last step: pay with KHQR.
          </p>
        </div>
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
          <KhqrPayment order={order} onUpdated={setOrder} />
        </div>
        <p className="text-center text-xs text-gray-400 mt-6">
          You can also pay later from{" "}
          <button onClick={() => navigate(`/orders/${order.orderNumber}`)} className="font-bold text-orange-600 underline">
            your order page
          </button>
          .
        </p>
      </div>
    );
  }

  const paymentSent = order.paymentStatus === "submitted";
  const paidNow = order.paymentMethod !== "cod" && order.paymentStatus === "paid";
  const awaitingCall = order.status === "pending_confirmation";

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-12 text-center">
      <div className="bg-green-50 p-8 rounded-full mb-6">
        {paymentSent ? <Clock size={64} className="text-green-500" /> : <CheckCircle2 size={64} className="text-green-500" />}
      </div>
      <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 mb-2">
        {paymentSent ? "Thank You!" : paidNow ? "Payment Received!" : "Order Placed!"}
      </h1>
      <p className="text-gray-500 mb-1">
        {paymentSent
          ? `We're checking your payment of ${formatPayment(order.paymentAmount, order.paymentCurrency)} and will confirm your order soon.`
          : paidNow
            ? "Your order is confirmed. We're getting it ready."
            : "Thank you for shopping with GAMMAX."}
      </p>

      {/* COD: the shop calls before shipping */}
      {awaitingCall && (
        <p className="flex items-center gap-2 text-sm text-orange-600 font-bold my-3 max-w-sm">
          <PhoneCall size={16} className="shrink-0" />
          Our team will call {order.address.phone} shortly to confirm your order.
        </p>
      )}

      <p className="text-gray-400 text-sm mb-1 mt-2">
        Order <span className="font-bold text-gray-700">{order.orderNumber}</span> · {order.itemCount} item
        {order.itemCount === 1 ? "" : "s"}
      </p>
      <p className="text-gray-400 text-sm mb-8">
        {order.paymentMethod === "cod" ? "Pay on delivery" : "Total"}:{" "}
        <span className="font-bold text-orange-600">{formatCurrency(order.total)}</span>
        {order.deliveryDays && ` · arrives in about ${order.deliveryDays} business days`}
      </p>

      {buttons}
    </div>
  );
};

export default OrderSuccess;