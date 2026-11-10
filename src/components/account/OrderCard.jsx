import React from "react";
import { Link } from "react-router-dom";
import { Package, ArrowRight, RotateCcw, XCircle, QrCode } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";
import { formatDate } from "../../../utils/formatDate";

const STATUS_COLOR = {
  pending: "bg-yellow-50 text-yellow-700",
  pending_confirmation: "bg-orange-50 text-orange-700",
  confirmed: "bg-blue-50 text-blue-700",
  processing: "bg-blue-50 text-blue-700",
  shipped: "bg-purple-50 text-purple-700",
  delivered: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

// Readable labels (no underscores)
const STATUS_LABEL = {
  pending: "Awaiting Payment",
  pending_confirmation: "Awaiting Confirmation",
};

const OrderCard = ({ order, onReorder, onCancel }) => (
  <div className="p-6 bg-gray-50 rounded-[2rem] border border-gray-100 hover:border-orange-200 hover:shadow-sm transition-all">
    <Link
      to={`/orders/${order.orderNumber}`}
      className="flex items-center justify-between group"
    >
      <div className="flex items-center gap-4">
        <div className="p-4 bg-white rounded-2xl text-orange-600 shadow-sm">
          <Package size={24} />
        </div>
        <div>
          <p className="font-black text-sm uppercase">{order.orderNumber}</p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md ${
                STATUS_COLOR[order.status] || "bg-gray-100 text-gray-600"
              }`}
            >
              {STATUS_LABEL[order.status] || order.status}
            </span>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
              {formatDate(order.date)}
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <p className="font-black text-orange-600">{formatCurrency(order.total)}</p>
        <ArrowRight size={16} className="text-gray-300 group-hover:text-orange-600 group-hover:translate-x-1 transition-all" />
      </div>
    </Link>

    {(onReorder || onCancel || order.awaitsPayment) && (
      <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-gray-100">
        {order.awaitsPayment && (
          <Link
            to={`/orders/${order.orderNumber}`}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white bg-orange-600 hover:bg-orange-500 px-4 py-2.5 rounded-xl transition-all"
          >
            <QrCode size={13} /> Pay now
          </Link>
        )}
        {onReorder && (
          <button
            onClick={onReorder}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-600 hover:text-orange-600 bg-white border border-gray-200 hover:border-orange-200 px-4 py-2.5 rounded-xl transition-all"
          >
            <RotateCcw size={13} /> Reorder
          </button>
        )}
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 bg-white border border-gray-200 hover:border-red-200 px-4 py-2.5 rounded-xl transition-all"
          >
            <XCircle size={13} /> Cancel
          </button>
        )}
      </div>
    )}
  </div>
);

export default OrderCard;