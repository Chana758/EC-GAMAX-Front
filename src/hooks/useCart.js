import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  applyCoupon,
  removeCoupon,
  selectCartItems,
  selectCartCount,
  selectCartSubtotal,
  selectCartDiscount,
  selectCartTotal,
} from "../features/cart/cartSlice";

// Cart state + actions in one hook
const useCart = () => {
  const dispatch = useDispatch();

  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectCartSubtotal);
  const discountAmount = useSelector(selectCartDiscount);
  const total = useSelector(selectCartTotal);
  const couponCode = useSelector((state) => state.cart.couponCode);
  const discountPercent = useSelector((state) => state.cart.discountPercent);

  const add = useCallback((product) => dispatch(addToCart(product)), [dispatch]);
  const remove = useCallback((id) => dispatch(removeFromCart(id)), [dispatch]);
  const setQuantity = useCallback(
    (id, quantity) => dispatch(updateQuantity({ id, quantity })),
    [dispatch]
  );
  const clear = useCallback(() => dispatch(clearCart()), [dispatch]);
  const applyCode = useCallback(
    (code, percent) => dispatch(applyCoupon({ code, percent })),
    [dispatch]
  );
  const removeCode = useCallback(() => dispatch(removeCoupon()), [dispatch]);

  const isInCart = useCallback((id) => items.some((i) => i.id === id), [items]);

  return {
    items,
    count,
    subtotal,
    discountAmount,
    total,
    couponCode,
    discountPercent,
    isEmpty: items.length === 0,
    isInCart,
    add,
    remove,
    setQuantity,
    clear,
    applyCode,
    removeCode,
  };
};

export default useCart;