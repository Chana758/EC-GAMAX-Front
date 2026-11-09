import axios from "axios";
const api= axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Accept': 'application/json',   
  },
  timeout: 15000,
});

// Request interceptor to add the Authorization header with the token
const PUBLIC_PATHS = ["/auth/login", "/auth/register"];

api.interceptors.request.use(
  (config) => {
    const isPublic = PUBLIC_PATHS.some((p) => config.url?.includes(p));
    const token = localStorage.getItem("auth_token");

    // Never send a token to login/register (guest.only would reject it with 403)
    if (token && !isPublic) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else {
      config.headers["Content-Type"] = "application/json";
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Handle unauthorized error (e.g., redirect to login)
          console.error('Unauthorized access - perhaps redirect to login.');
          break;
        case 403:
          // Handle forbidden error
          console.error('Forbidden access - you do not have permission.');
          break;
        case 404:
          // Handle not found error
          console.error('Resource not found.');
          break;
        case 500:
          // Handle internal server error
          console.error('Internal server error - please try again later.');
          break;
        default:
          console.error(`Error: ${error.response.status} - ${error.response.statusText}`);
      }
      
    }else {
      console.error('Network error or request timeout');
    }
    return Promise.reject(error);
  }
);

export default api;