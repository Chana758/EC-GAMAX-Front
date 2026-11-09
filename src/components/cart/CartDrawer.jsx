import React from "react";
import { Link } from "react-router-dom";
import { X, ShoppingBag, ArrowRight } from "lucide-react";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../../utils/formatCurrency";
import CartItem from "./CartItem";
import IconButton from "../common/IconButton";
import Button from "../common/Button";

const CartDrawer = ({ isOpen, onClose }) => {
  const { items, count, subtotal, isEmpty } = useCart();

  return (
    <div className={`fixed inset-0 z-[130] transition-all duration-300 ${isOpen ? "visible" : "invisible"}`}>
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white z-[140] shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-lg font-black uppercase italic tracking-tighter text-gray-900">
            My Bag <span className="text-orange-600">({count})</span>
          </h2>
          <IconButton onClick={onClose} icon={X} variant="close" iconSize={20} title="Close cart" />
        </div>

        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <div className="bg-gray-50 p-6 rounded-full mb-4">
              <ShoppingBag size={32} className="text-gray-300" />
            </div>
            <p className="text-sm font-bold text-gray-500">Your bag is empty</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="scale-95 origin-top">
                <CartItem item={item} />
              </div>
            ))}
          </div>
        )}

        {!isEmpty && (
          <div className="border-t border-gray-100 p-6 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 font-medium">Subtotal</span>
              <span className="font-black text-gray-900">{formatCurrency(subtotal)}</span>
            </div>
            <Link to="/cart" onClick={onClose}>
              <Button variant="outline" fullWidth className="mb-2">
                View Full Cart
              </Button>
            </Link>
            <Link to="/checkout" onClick={onClose}>
              <Button variant="primary" fullWidth icon={ArrowRight}>
                Checkout Now
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;