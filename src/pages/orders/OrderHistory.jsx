import React, { useEffect, useState } from "react";
import { ShoppingBag, RefreshCw } from "lucide-react";
import { useDispatch } from "react-redux";
import orderApi from "../../api/orderApi";
import { mapOrder, orderItemToCartItem } from "../../../utils/mapOrder";
import getErrorMessage from "../../../utils/getErrorMessage";
import { addToCart } from "../../features/cart/cartSlice";
import useToast from "../../hooks/useToast";
import EmptyState from "../../components/common/EmptyState";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import Button from "../../components/common/Button";
import OrderCard from "../../components/account/OrderCard";

const OrderHistory = () => {
  const dispatch = useDispatch();
  const { toast, showToast, hideToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState({ current: 0, last: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderToCancel, setOrderToCancel] = useState(null);

  // Newest first, 10 per page; "Load more" appends the next page
  const fetchPage = (pageNumber) =>
    orderApi
      .list(pageNumber)
      .then(({ data, meta }) => {
        const mapped = data.map(mapOrder);
        setOrders((list) => (pageNumber === 1 ? mapped : [...list, ...mapped]));
        setPage({ current: meta.current_page, last: meta.last_page });
        setError("");
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));

  useEffect(() => {
    fetchPage(1);
  }, []); // once on open

  const loadMore = () => {
    setIsLoading(true);
    fetchPage(page.current + 1);
  };

  // The list has no items: fetch the order, then add its lines to the cart
  const handleReorder = async (order) => {
    try {
      const full = mapOrder(await orderApi.get(order.orderNumber));
      full.items.forEach((item) => {
        for (let n = 0; n < item.quantity; n++) dispatch(addToCart(orderItemToCartItem(item)));
      });
      showToast(`${full.itemCount} item${full.itemCount > 1 ? "s" : ""} added to your bag!`);
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  const handleCancelConfirm = async () => {
    const number = orderToCancel;
    setOrderToCancel(null);
    try {
      const updated = mapOrder(await orderApi.cancel(number));
      setOrders((list) => list.map((o) => (o.orderNumber === number ? { ...o, ...updated, itemCount: o.itemCount } : o)));
      showToast("Order cancelled.", "info");
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    }
  };

  if (isLoading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-[#fbfbfb] py-12 px-6 md:px-20">
        <div className="max-w-4xl mx-auto space-y-4" aria-busy="true">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-28 rounded-[2rem] bg-gray-100 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="font-bold text-gray-500">{error}</p>
        <Button variant="outline" icon={RefreshCw} iconPosition="left" onClick={() => { setIsLoading(true); fetchPage(1); }}>
          Try again
        </Button>
      </div>
    );
  }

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
              onCancel={order.canCancel ? () => setOrderToCancel(order.orderNumber) : null}
            />
          ))}
        </div>

        {page.current < page.last && (
          <div className="flex justify-center mt-8">
            <Button variant="outline" onClick={loadMore} disabled={isLoading}>
              {isLoading ? "Loading..." : "Load more"}
            </Button>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!orderToCancel}
        onClose={() => setOrderToCancel(null)}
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

export default OrderHistory;
