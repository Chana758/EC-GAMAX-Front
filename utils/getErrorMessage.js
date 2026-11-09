// Set to true to avoid revealing which emails already have an account
const HIDE_EMAIL_EXISTS = true;

// Safe, generic messages. We never show raw server text (routes, stack traces, internals).
const getErrorMessage = (error) => {
  // Details for developers only; never shown to users and stripped from production builds
  if (import.meta.env.DEV) console.error("[API ERROR]", error);

  // No response: server down, offline, or CORS
  if (!error?.response) {
    return "Unable to connect. Please check your internet connection and try again.";
  }

  const { status, data } = error.response;

  switch (status) {
    case 422: {
      // Validation errors are intended for users, but filter them
      const errors = data?.errors || {};
      if (HIDE_EMAIL_EXISTS && errors.email) {
        const msg = String(errors.email[0]).toLowerCase();
        if (msg.includes("already") || msg.includes("taken") || msg.includes("in use")) {
          return "We couldn't create an account with these details. Please try different information or sign in.";
        }
      }
      const first = Object.values(errors)[0]?.[0];
      return first || "Please check your information and try again.";
    }
    case 401:
      return "Your session has expired. Please sign in again.";
    case 403:
      return "You don't have permission to do this.";
    case 404:
      return "The service is temporarily unavailable. Please try again later.";
    case 419:
    case 429:
      return "Too many attempts. Please wait a moment and try again.";
    default:
      if (status >= 500) return "Something went wrong on our side. Please try again later.";
      return "Something went wrong. Please try again.";
  }
};

export default getErrorMessage;