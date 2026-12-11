import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, RotateCcw, XCircle, PhoneCall, MessageSquare, Clock, FileText, Star } from "lucide-react";
import { useDispatch } from "react-redux";
import orderApi from "../../api/orderApi";
import { mapOrder, orderItemToCartItem, PAYMENT_LABELS, paymentStatusText } from "../../../utils/mapOrder";
import { formatCurrency, formatPayment } from "../../../utils/formatCurrency";
import { formatDate } from "../../../utils/formatDate";
import getErrorMessage from "../../../utils/getErrorMessage";
import { addToCart } from "../../features/cart/cartSlice";
import useToast from "../../hooks/useToast";
import OrderStatusTimeline from "../../components/account/OrderStatusTimeline";
import OrderDetailsSkeleton from "../../components/account/OrderDetailsSkeleton";
import KhqrPayment from "../../components/checkout/KhqrPayment";
import Button from "../../components/common/Button";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";

const OrderDetails = () => {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { toast, showToast, hideToast } = useToast();

  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    let alive = true;
    orderApi
      .get(orderNumber)
      .then((data) => alive && setOrder(mapOrder(data)))
      .catch(() => alive && setOrder(null))
      .finally(() => alive && setIsLoading(false));
    return () => {
      alive = false;
    };
  }, [orderNumber]);

  const handleReorder = () => {
    order.items.forEach((item) => {
      for (let n = 0; n < item.quantity; n++) dispatch(addToCart(orderItemToCartItem(item)));
    });
    showToast(`${order.itemCount} item${order.itemCount > 1 ? "s" : ""} added to your bag!`);
  };

  const handleCancelConfirm = async () => {
    setShowCancelConfirm(false);
    setIsCancelling(true);
    try {
      setOrder(mapOrder(await orderApi.cancel(orderNumber)));
      showToast("Order cancelled.", "info");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) return <OrderDetailsSkeleton />;

  if (!order) {
    return (
      <div className="text-center py-20 space-y-6">
        <p className="font-bold text-gray-500">Order not found.</p>
        <Button variant="outline" onClick={() => navigate("/orders")}>
          My Orders
        </Button>
      </div>
    );
  }

  const awaitingCall = order.status === "pending_confirmation";
  const isCancelled = order.status === "cancelled";
  const isDelivered = order.status === "delivered";
  const paymentSent = order.paymentStatus === "submitted" && !isCancelled;

  const cancelledText =
    order.cancelledBy === "system"
      ? "This order was cancelled because it was not paid in time. Nothing was charged."
      : order.cancelledBy === "staff"
      ? "This order was cancelled by GAMMAX."
      : "You cancelled this order.";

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
              <h1 className="text-2xl font-black italic uppercase tracking-tighter text-gray-900">{order.orderNumber}</h1>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">
                Placed on {formatDate(order.date)}
              </p>
            </div>
            <p className="text-3xl font-black text-orange-600 italic tracking-tighter">{formatCurrency(order.total)}</p>
          </div>

          {/* KHQR: still waiting for the customer's payment */}
          {order.awaitsPayment && (
            <div className="mb-8 p-6 rounded-3xl border-2 border-orange-100 bg-orange-50/30">
              <KhqrPayment order={order} onUpdated={setOrder} />
            </div>
          )}

          {paymentSent && (
            <div className="mb-8 flex items-start gap-3 p-5 bg-blue-50 border border-blue-100 rounded-2xl">
              <Clock size={20} className="text-blue-600 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-blue-700">
                Payment sent ({formatPayment(order.paymentAmount, order.paymentCurrency)}). We are checking it and will
                confirm your order soon.
              </p>
            </div>
          )}

          {/* COD: waiting for the confirmation call */}
          {awaitingCall && (
            <div className="mb-8 flex items-start gap-3 p-5 bg-orange-50 border border-orange-100 rounded-2xl">
              <PhoneCall size={20} className="text-orange-600 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-orange-700">
                Waiting for our confirmation call. We will call {order.address.phone} before shipping.
              </p>
            </div>
          )}

          {isCancelled ? (
            <div className="mb-10 flex items-start gap-3 p-5 bg-red-50 border border-red-100 rounded-2xl">
              <XCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-red-600">{cancelledText}</p>
                {order.cancelReason && order.cancelledBy !== "system" && (
                  <p className="text-xs text-red-500 mt-1">Reason: {order.cancelReason}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="mb-10">
              <OrderStatusTimeline status={order.status} trackingNumber={order.trackingNumber} />
              {order.deliveryDays && !["shipped", "delivered"].includes(order.status) && (
                <p className="text-xs text-gray-400 font-medium text-center mt-4">
                  Usually delivered in {order.deliveryDays} business days after confirmation.
                </p>
              )}
            </div>
          )}

          {/* Delivered: invite the customer to review what they received */}
          {isDelivered && (
            <div className="mb-8 flex items-start gap-3 p-5 bg-green-50 border border-green-100 rounded-2xl">
              <Star size={20} className="text-green-600 shrink-0 mt-0.5" />
              <p className="text-sm font-bold text-green-700">
                Your order was delivered. Happy with it? Tap “Write a review” under an item to tell other customers.
              </p>
            </div>
          )}

          {/* Delivery + payment summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="p-5 rounded-2xl border border-gray-100">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Shipping To</h4>
              <p className="font-bold text-sm text-gray-900">{order.address.fullName}</p>
              <p className="text-xs text-gray-500">{order.address.phone}</p>
              <p className="text-xs text-gray-500">
                {order.address.address}, {order.address.province}
              </p>
              {order.address.mapUrl && (
                <a href={order.address.mapUrl} target="_blank" rel="noreferrer" className="inline-block mt-1 text-[11px] font-bold text-green-700 hover:text-orange-600">
                  Location pinned · view on map
                </a>
              )}
            </div>
            <div className="p-5 rounded-2xl border border-gray-100">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Payment</h4>
              <p className="font-bold text-sm text-gray-900 uppercase">{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</p>
              <p className={`text-xs mt-1 ${order.paymentStatus === "paid" ? "text-green-600 font-bold" : "text-gray-500"}`}>
                {paymentStatusText(order)}
              </p>
            </div>
          </div>

          {order.note && (
            <div className="mb-8 flex items-start gap-3 p-4 bg-gray-50 border border-gray-100 rounded-2xl">
              <MessageSquare size={16} className="text-gray-400 shrink-0 mt-0.5" />
              <p className="text-xs text-gray-600">{order.note}</p>
            </div>
          )}

          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">
              Items ({order.itemCount})
            </h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4">
                  {item.image && (
                    <img src={item.image} alt="" className="w-14 h-14 object-contain rounded-xl bg-gray-50 border border-gray-100 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    {item.slug ? (
                      <Link to={`/product/${item.slug}`} className="text-sm font-bold text-gray-800 hover:text-orange-600 line-clamp-2">
                        {item.title}
                      </Link>
                    ) : (
                      <p className="text-sm font-bold text-gray-800 line-clamp-2">{item.title}</p>
                    )}
                    <p className="text-xs text-gray-400">
                      {formatCurrency(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="font-bold text-sm text-gray-900">{formatCurrency(item.lineTotal)}</span>
                    {isDelivered && item.slug && (
                      <Link
                        to={`/product/${item.slug}#reviews`}
                        className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-orange-600 hover:text-orange-700"
                      >
                        <Star size={12} /> Write a review
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 space-y-2 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-gray-500">
                  <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                  <span className="text-green-600">-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span>{order.shippingFee === 0 ? "Free" : formatCurrency(order.shippingFee)}</span>
              </div>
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
              Buy Again
            </Button>
            <Button variant="outline" icon={FileText} iconPosition="left" onClick={() => navigate(`/orders/${order.orderNumber}/invoice`)}>
              Invoice
            </Button>
            {order.canCancel && (
              <Button
                variant="outline"
                icon={XCircle}
                iconPosition="left"
                className="!text-red-500 hover:!border-red-300 hover:!text-red-600"
                onClick={() => setShowCancelConfirm(true)}
                disabled={isCancelling}
              >
                {isCancelling ? "Cancelling..." : "Cancel Order"}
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
        description="This will cancel the order and can't be undone."
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
      />

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  );
};

export default OrderDetails;