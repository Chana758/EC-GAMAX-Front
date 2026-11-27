import { createSlice } from "@reduxjs/toolkit";
import favoriteApi from "../../api/favoriteApi";
import { logout } from "../auth/authSlice";
import { mapProducts } from "../../../utils/mapProduct";

const initialState = {
  items: [],
};

const favoriteSlice = createSlice({
  name: "favorite",
  initialState,
  reducers: {
    toggleFavorite: (state, action) => {
      const product = action.payload;
      const exists = state.items.find((p) => p.id === product.id);

      if (exists) {
        state.items = state.items.filter((p) => p.id !== product.id);
      } else {
        state.items.push(product);
      }
    },
    // Replace the whole list with the one from the server
    setFavorites: (state, action) => {
      state.items = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Logging out empties the hearts, so the next person on this browser starts clean
    builder.addCase(logout, () => initialState);
  },
});

export const { toggleFavorite, setFavorites } = favoriteSlice.actions;

// Heart click: change the screen first, then tell the server (logged-in users only)
export const syncToggleFavorite = (product) => async (dispatch, getState) => {
  const wasFavorite = getState().favorite.items.some((p) => p.id === product.id);
  dispatch(toggleFavorite(product));

  if (!getState().auth.isAuthenticated) return;

  try {
    if (wasFavorite) {
      await favoriteApi.remove(product.id);
    } else {
      await favoriteApi.add(product.id);
    }
  } catch {
    dispatch(toggleFavorite(product)); // the server said no: undo the click
  }
};

// Get the list from the server. mergeLocal: also save hearts clicked before logging in
export const loadFavorites = ({ mergeLocal = false } = {}) => async (dispatch, getState) => {
  if (!getState().auth.isAuthenticated) return;

  try {
    if (mergeLocal) {
      const localItems = getState().favorite.items;
      await Promise.allSettled(localItems.map((p) => favoriteApi.add(p.id)));
    }
    const list = await favoriteApi.list();
    dispatch(setFavorites(mapProducts(list)));
  } catch {
    // offline or server error: keep the hearts we already have
  }
};

export default favoriteSlice.reducer;