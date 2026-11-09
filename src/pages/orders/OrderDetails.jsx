import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, RotateCcw, XCircle, PhoneCall } from "lucide-react";
import { useDispatch } from "react-redux";
import { storage } from "../../../utils/storage";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDate } from "../../../utils/formatDate";
import { CANCELLABLE_STATUSES, ORDER_STATUS } from "../../../utils/constants";
import { addToCart } from "../../features/cart/cartSlice";
import useToast from "../../hooks/useToast";
import OrderStatusTimeline from "../../components/account/OrderStatusTimeline";
import OrderDetailsSkeleton from "../../components/account/OrderDetailsSkeleton";
import Button from "../../components/common/Button";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";

const OrderDetails = () => {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { toast, showToast, hideToast } = useToast();

  const [order, setOrder] = useState(() => {
    const orders = storage.get("orders", []);
    return orders.find((o) => o.orderNumber === orderNumber) || null;
  });
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 350);
    return () => clearTimeout(timer);
  }, [orderNumber]);

  const handleReorder = () => {
    order.items.forEach((item) => dispatch(addToCart(item)));
    showToast(`${order.items.length} item${order.items.length > 1 ? "s" : ""} added to your bag!`);
  };

  const handleCancelConfirm = () => {
    const orders = storage.get("orders", []);
    const updated = orders.map((o) =>
      o.orderNumber === orderNumber ? { ...o, status: ORDER_STATUS.CANCELLED } : o
    );
    storage.set("orders", updated);
    setOrder((prev) => ({ ...prev, status: ORDER_STATUS.CANCELLED }));
    setShowCancelConfirm(false);
    showToast("Order cancelled.", "info");
  };

  if (isLoading) return <OrderDetailsSkeleton />;

  if (!order) {
    return (
      <div className="text-center py-20">
        <p className="font-bold text-gray-500">Order not found.</p>
      </div>
    );
  }

  const canCancel = CANCELLABLE_STATUSES.includes(order.status);
  const isCod = order.paymentMethod === "cod";
  const awaitingCall = order.status === ORDER_STATUS.PENDING_CONFIRMATION;

  // The timeline doesn't know "pending_confirmation" yet, so show it as "pending"
  const timelineStatus = order.status;

  return (
    <div className="min-h-screen bg-[#fbfbfb] py-12 px-6 md:px-20">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-2 mb-8 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft size={14} /> Back to Orders
        </button>

        <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-gray-100 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-10">
            <div>
              <h1 className="text-2xl font-black italic uppercase tracking-tighter text-gray-900">
                {order.orderNumber}
              </h1>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">
                Placed on {formatDate(order.date)}
              </p>
            </div>
            <p className="text-3xl font-black text-orange-600 italic tracking-tighter">
              {formatCurrency(order.total)}
            </p>
          </div>

          {/* COD: waiting for the confirmation call */}
          {awaitingCall && (
            <div className="mb-8 flex items-start gap-3 p-5 bg-orange-50 border border-orange-100 rounded-2xl">
              <PhoneCall size={20} className="text-orange-600 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-orange-700">
                Waiting for confirmation call. Our team will call {order.address?.phone} before shipping.
              </p>
            </div>
          )}

          {order.status === ORDER_STATUS.CANCELLED ? (
            <div className="mb-10 flex items-center gap-3 p-5 bg-red-50 border border-red-100 rounded-2xl">
              <XCircle size={20} className="text-red-500 shrink-0" />
              <p className="text-sm font-bold text-red-600">This order has been cancelled.</p>
            </div>
          ) : (
            <div className="mb-10">
              <OrderStatusTimeline status={timelineStatus} trackingNumber={order.trackingNumber} />
            </div>
          )}

          {/* Delivery + payment summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="p-5 rounded-2xl border border-gray-100">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Shipping To</h4>
              <p className="font-bold text-sm text-gray-900">{order.address?.fullName}</p>
              <p className="text-xs text-gray-500">{order.address?.phone}</p>
              <p className="text-xs text-gray-500">
                {order.address?.address}
                {order.address?.province ? `, ${order.address.province}` : ""}
              </p>
            </div>
            <div className="p-5 rounded-2xl border border-gray-100">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Payment</h4>
              <p className="font-bold text-sm text-gray-900 uppercase">
                {order.paymentMethod === "cod"
                  ? "Cash on Delivery"
                  : order.paymentMethod === "khqr"
                  ? "KHQR"
                  : "ABA PayWay (Card)"}
              </p>
              {isCod && (
                <p className="text-xs text-gray-500 mt-1">Pay the courier when you receive your order.</p>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">
              Items ({order.items?.length || 0})
            </h3>
            <div className="space-y-3">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 font-medium">
                    {item.title} × {item.quantity}
                  </span>
                  <span className="font-bold text-gray-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price breakdown (older orders may not have these fields) */}
            <div className="mt-6 pt-4 border-t border-gray-100 space-y-2 text-sm">
              {order.subtotal != null && (
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>
              )}
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                  <span className="text-green-600">-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}
              {order.shippingFee != null && (
                <div className="flex justify-between text-gray-500">
                  <span>Shipping</span>
                  <span>{order.shippingFee === 0 ? "Free" : formatCurrency(order.shippingFee)}</span>
                </div>
              )}
              {order.codFee > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>COD Fee</span>
                  <span>{formatCurrency(order.codFee)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-gray-900 pt-2">
                <span>Total</span>
                <span className="text-orange-600">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-10 pt-8 border-t border-gray-100">
            <Button variant="outline" icon={RotateCcw} iconPosition="left" onClick={handleReorder}>
              Reorder
            </Button>
            {canCancel && (
              <Button
                variant="outline"
                icon={XCircle}
                iconPosition="left"
                className="!text-red-500 hover:!border-red-300 hover:!text-red-600"
                onClick={() => setShowCancelConfirm(true)}
              >
                Cancel Order
              </Button>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showCancelConfirm}
        onClose={() => setShowCancelConfirm(false)}
        onConfirm={handleCancelConfirm}
        title="Cancel this order?"
        description="This will mark the order as cancelled. This can't be undone."
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
      />

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
};

export default OrderDetails;