import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../../utils/formatCurrency";
import ConfirmModal from "../common/ConfirmModal";

// "Color / Size" label from the selectedVariant object (empty if none)
const formatVariant = (selectedVariant) => {
  if (!selectedVariant) return null;
  const parts = [selectedVariant.color, selectedVariant.size].filter(Boolean);
  return parts.length > 0 ? parts.join(" / ") : null;
};

const CartItem = ({ item }) => {
  const { remove, setQuantity } = useCart();
  const [showConfirm, setShowConfirm] = useState(false);
  const variantText = formatVariant(item.selectedVariant);

  // At quantity 1, minus asks before removing the item
  const handleDecrease = () => {
    if (item.quantity <= 1) setShowConfirm(true);
    else setQuantity(item.id, item.quantity - 1);
  };

  const handleRemove = () => {
    remove(item.id);
    setShowConfirm(false);
  };

  return (
    <div className="flex flex-col sm:flex-row gap-6 p-6 bg-white border border-gray-100 rounded-2xl hover:shadow-md transition-shadow duration-300">
      <Link
        to={`/product/${item.slug}`}
        className="shrink-0 bg-gray-50 rounded-xl p-2 flex items-center justify-center w-full sm:w-32 h-32"
      >
        <img src={item.image} alt={item.title} className="w-24 h-24 object-contain mix-blend-multiply" />
      </Link>

      <div className="flex-1 flex flex-col justify-between">
        <div className="flex justify-between items-start gap-4">
          <div>
            <Link
              to={`/product/${item.slug}`}
              className="font-bold text-gray-900 hover:text-orange-600 transition-colors line-clamp-2 text-lg"
            >
              {item.title}
            </Link>
            {variantText && <p className="text-xs text-gray-400 font-medium mt-0.5">{variantText}</p>}
            <p className="text-orange-600 font-black text-xl mt-1 tracking-tighter italic">
              {formatCurrency(item.price)}
            </p>
          </div>
          <button
            className="text-gray-300 hover:text-red-500 transition-colors p-2 shrink-0"
            onClick={() => setShowConfirm(true)}
            title="Remove item"
          >
            <Trash2 size={20} />
          </button>
        </div>

        <div className="flex items-center justify-between mt-6">
          <div className="flex items-center bg-gray-100 rounded-xl p-1 shadow-inner">
            <button
              className="p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all"
              onClick={handleDecrease}
              aria-label="Decrease quantity"
            >
              <Minus size={14} />
            </button>
            <span className="w-12 text-center font-bold text-sm text-gray-900">{item.quantity}</span>
            <button
              className="p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all"
              onClick={() => setQuantity(item.id, item.quantity + 1)}
              aria-label="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="text-right">
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Subtotal</p>
            <p className="font-black text-gray-900 tracking-tighter text-lg">
              {formatCurrency(item.price * item.quantity)}
            </p>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleRemove}
        title="Remove item?"
        description={`Remove "${item.title}" from your cart?`}
        confirmLabel="Remove"
      />
    </div>
  );
};

export default CartItem;