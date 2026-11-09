import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { storage } from "../../../utils/storage";
import { formatCurrency } from "../../../utils/formatCurrency";
import Button from "../../components/common/Button";

const OrderSuccess = () => {
  const { orderNumber } = useParams();
  const navigate = useNavigate();

  const order = storage.get("orders", []).find((o) => o.orderNumber === orderNumber);

  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <p className="font-bold text-gray-500 mb-6">Order not found.</p>
        <Button variant="primary" onClick={() => navigate("/")}>
          Back to Home
        </Button>
      </div>
    );
  }

  const needsConfirmation = order.status === "pending_confirmation";

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="bg-green-50 p-8 rounded-full mb-6">
        <CheckCircle2 size={64} className="text-green-500" />
      </div>
      <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 mb-2">
        Order Placed!
      </h1>
      <p className="text-gray-500 mb-1">Thank you for shopping with GAMMAX.</p>

      {/* COD: the seller calls before shipping */}
      {needsConfirmation && (
        <p className="text-sm text-orange-600 font-bold my-3 max-w-sm">
          Our team will call {order.address?.phone} shortly to confirm your order before shipping.
        </p>
      )}

      <p className="text-gray-400 text-sm mb-8">
        Order <span className="font-bold text-gray-700">{order.orderNumber}</span> · Total{" "}
        <span className="font-bold text-orange-600">{formatCurrency(order.total)}</span>
      </p>
      <div className="flex gap-4">
        <Button variant="primary" onClick={() => navigate("/")}>
          Continue Shopping
        </Button>
        <Button variant="outline" onClick={() => navigate("/orders")}>
          View Orders
        </Button>
      </div>
    </div>
  );
};

export default OrderSuccess;