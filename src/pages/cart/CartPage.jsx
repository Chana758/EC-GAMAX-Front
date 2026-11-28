import React from "react";
import { ShoppingBag } from "lucide-react";
import useCart from "../../hooks/useCart";
import EmptyState from "../../components/common/EmptyState";
import CartItem from "../../components/cart/CartItem";
import CartSummary from "../../components/cart/CartSummary";

function CartPage() {
  const { items, count, isEmpty } = useCart();

  if (isEmpty) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your Bag is Empty"
        description="Looks like you haven't added anything to your cart yet."
        actionLabel="START SHOPPING"
        actionTo="/"
      />
    );
  }

  return (
    <div className="max-w-7xl 3xl:max-w-[100rem] mx-auto px-4 sm:px-8 md:px-16 py-12 bg-white relative">
      <div className="flex items-center gap-4 mb-10 border-b pb-6">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900">
          My Shopping Bag
        </h2>
        <span className="bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full">
          {count} {count === 1 ? "Item" : "Items"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        <div className="lg:col-span-2 space-y-6">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <div className="lg:col-span-1">
          <CartSummary />
        </div>
      </div>
    </div>
  );
}

export default CartPage;