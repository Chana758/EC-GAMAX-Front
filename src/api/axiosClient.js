import axios from "axios";

// One axios instance for the whole app.
// baseURL comes from .env (VITE_API_BASE_URL), e.g. http://localhost:8001/api/v1
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1",
  headers: {
    Accept: "application/json",
  },
  timeout: 15000,
});

// Login, register and password reset use the backend's guest.only middleware:
// a request that carries a valid token gets 403 "You are already logged in".
const PUBLIC_PATHS = ["/auth/login", "/auth/register", "/auth/forgot-password", "/auth/reset-password"];

// Runs before every request
api.interceptors.request.use(
  (config) => {
    const isPublic = PUBLIC_PATHS.some((p) => config.url?.includes(p));
    const token = localStorage.getItem("auth_token");

    // Send the token everywhere except login/register
    if (token && !isPublic) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Content-Type is set by axios itself:
    // plain object -> application/json
    // FormData     -> multipart/form-data with boundary (set by the browser)
    return config;
  },
  (error) => Promise.reject(error)
);

// The saved token no longer works (expired, revoked, or the account was removed).
// Forget the session and reload: the app starts again as a guest, and protected
// pages send the user to /login. Same localStorage keys as authSlice and store.js.
let loggingOut = false;
const endSession = () => {
  if (loggingOut) return; // several requests can fail at once
  loggingOut = true;
  localStorage.removeItem("auth_token");
  localStorage.removeItem("user");
  localStorage.removeItem("favorite");
  window.location.reload();
};

// Runs after every response
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Only when we sent a token: a wrong password on login is 422, not 401,
          // and a guest without a token has no session to end.
          if (error.config?.headers?.Authorization) {
            console.error("Session expired - logging out.");
            endSession();
          }
          break;
        case 403:
          console.error("Forbidden access - you do not have permission.");
          break;
        case 404:
          console.error("Resource not found.");
          break;
        case 500:
          console.error("Internal server error - please try again later.");
          break;
        default:
          console.error(`Error: ${error.response.status} - ${error.response.statusText}`);
      }
    } else {
      console.error("Network error or request timeout");
    }
    return Promise.reject(error);
  }
);

export default api;