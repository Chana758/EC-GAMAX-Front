import React, { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useDispatch } from "react-redux";
import { storage } from "../../../utils/storage";
import { CANCELLABLE_STATUSES, ORDER_STATUS } from "../../../utils/constants";
import { addToCart } from "../../features/cart/cartSlice";
import useToast from "../../hooks/useToast";
import EmptyState from "../../components/common/EmptyState";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import OrderCard from "../../components/account/OrderCard";

const OrderHistory = () => {
  const dispatch = useDispatch();
  const { toast, showToast, hideToast } = useToast();

  // Newest first for display; stored oldest first
  const [orders, setOrders] = useState(() => storage.get("orders", []).slice().reverse());
  const [orderToCancel, setOrderToCancel] = useState(null);

  const persistOrders = (displayOrders) => {
    storage.set("orders", displayOrders.slice().reverse());
  };

  const handleReorder = (order) => {
    order.items.forEach((item) => dispatch(addToCart(item)));
    showToast(`${order.items.length} item${order.items.length > 1 ? "s" : ""} added to your bag!`);
  };

  const handleCancelConfirm = () => {
    const updated = orders.map((o) =>
      o.orderNumber === orderToCancel ? { ...o, status: ORDER_STATUS.CANCELLED } : o
    );
    setOrders(updated);
    persistOrders(updated);
    setOrderToCancel(null);
    showToast("Order cancelled.", "info");
  };

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="No orders yet"
        description="Your order history will show up here once you place an order."
        actionLabel="Start Shopping"
        actionTo="/"
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fbfbfb] py-12 px-6 md:px-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-black italic uppercase tracking-tighter text-gray-900 mb-10">
          My <span className="text-orange-600">Orders</span>
        </h1>

        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard
              key={order.orderNumber}
              order={order}
              onReorder={() => handleReorder(order)}
              onCancel={
                CANCELLABLE_STATUSES.includes(order.status)
                  ? () => setOrderToCancel(order.orderNumber)
                  : null
              }
            />
          ))}
        </div>
      </div>

      <ConfirmModal
        isOpen={!!orderToCancel}
        onClose={() => setOrderToCancel(null)}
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

export default OrderHistory;