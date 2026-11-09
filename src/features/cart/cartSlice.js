import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  couponCode: null,
  discountPercent: 0, 
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          ...action.payload,
          quantity: 1,
        });
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(
        (item) => item.id !== action.payload
      );
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      const item = state.items.find((item) => item.id === id);
      if (!item) return;

      // Remove the item if quantity drops below 1
      if (quantity < 1) {
        state.items = state.items.filter((i) => i.id !== id);
      } else {
        item.quantity = quantity;
      }
},
    clearCart: (state) => {
      state.items = [];
      state.couponCode = null; 
      state.discountPercent = 0;
    },
    applyCoupon: (state, action) => {
      state.couponCode = action.payload.code;
      state.discountPercent = action.payload.percent;
    },

    removeCoupon: (state) => {
      state.couponCode = null;
      state.discountPercent = 0;
    },
  },
});
// Selectors: single source of truth for cart numbers
export const selectCartItems = (state) => state.cart.items;

// Total quantity (used by header badge, drawer and cart page)
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

export const selectCartDiscount = (state) =>
  (selectCartSubtotal(state) * state.cart.discountPercent) / 100;

export const selectCartTotal = (state) =>
  selectCartSubtotal(state) - selectCartDiscount(state);
export const {
  addToCart,
  removeFromCart,
  clearCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
} = cartSlice.actions;
export default cartSlice.reducer;