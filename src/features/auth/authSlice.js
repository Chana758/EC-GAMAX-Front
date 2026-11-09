import { createSlice } from "@reduxjs/toolkit";
import { storage } from "../../../utils/storage";

const savedUser = storage.get("user");
const savedToken = localStorage.getItem("auth_token");

const initialState = {
  user: savedUser || null,
  isAuthenticated: !!(savedUser && savedToken),
};

const saveSession = (state, { user, token }) => {
  state.user = user;
  state.isAuthenticated = true;
  storage.set("user", user);
  localStorage.setItem("auth_token", token);
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // payload = { user, token }
    loginSuccess: (state, action) => saveSession(state, action.payload),
    registerSuccess: (state, action) => saveSession(state, action.payload),
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      storage.remove("user");
      localStorage.removeItem("auth_token");
    },
    updateProfile: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      storage.set("user", state.user);
    },
  },
});

export const { loginSuccess, registerSuccess, logout, updateProfile } = authSlice.actions;
export default authSlice.reducer;