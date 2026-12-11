import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  clearCart,
  selectCartItems,
  selectCartCount,
  selectCartSubtotal,
} from "../features/cart/cartSlice";

// Cart state + actions in one hook
const useCart = () => {
  const dispatch = useDispatch();

  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectCartSubtotal);

  const add = useCallback((product) => dispatch(addToCart(product)), [dispatch]);
  const remove = useCallback((id) => dispatch(removeFromCart(id)), [dispatch]);
  const setQuantity = useCallback(
    (id, quantity) => dispatch(updateQuantity({ id, quantity })),
    [dispatch]
  );
  const clear = useCallback(() => dispatch(clearCart()), [dispatch]);

  const isInCart = useCallback((id) => items.some((i) => i.id === id), [items]);

  return {
    items,
    count,
    subtotal,
    isEmpty: items.length === 0,
    isInCart,
    add,
    remove,
    setQuantity,
    clear,
  };
};

export default useCart;