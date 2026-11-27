import { configureStore } from "@reduxjs/toolkit";
import productReducer from "../features/products/ProductSlice";
import cartReducer from "../features/cart/cartSlice";
import authReducer from "../features/auth/authSlice";
import favoriteReducer, { loadFavorites } from "../features/favorites/favoriteSlice";
import { storage } from "../../utils/storage";

// The cart survives a page refresh. Only ids, quantities and display info are kept:
// checkout always gets prices and stock from the server.
const CART_KEY = "cart";
const FAVORITE_KEY = "favorite";
const savedItems = storage.get(CART_KEY, null)?.items;
const savedFavorites = storage.get(FAVORITE_KEY, null)?.items;

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    product: productReducer,
    auth: authReducer,
    favorite: favoriteReducer,
  },
  preloadedState: {
    cart: Array.isArray(savedItems)
      ? { items: savedItems, couponCode: null, discountPercent: 0 }
      : undefined,
    favorite: Array.isArray(savedFavorites)
      ? { items: savedFavorites }
      : undefined,
  },
});

let lastItems = store.getState().cart.items;
let lastFavorites = store.getState().favorite.items;
store.subscribe(() => {
  const { items } = store.getState().cart;
  const { items: favoriteItems } = store.getState().favorite;
  if (items !== lastItems){
      lastItems = items;
      try {
        storage.set(CART_KEY, { items });
      } catch {
        // storage full or blocked (private mode): the cart still works for this visit
      }
  } ;

  if(favoriteItems !== lastFavorites){
    lastFavorites = favoriteItems;
    try {
      storage.set(FAVORITE_KEY, { items: favoriteItems });
    } catch {
      // storage full or blocked (private mode): the favorites still work for this visit
    }
  }
});
// Logged in from an earlier visit: get the hearts from the server
store.dispatch(loadFavorites());
