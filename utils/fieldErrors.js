// 422 answers from the API: { errors: { field: ["message"] } } -> { field: "message" }
// (Other errors: use getErrorMessage.)
export const fieldErrors = (error) => {
  if (error?.response?.status !== 422) return {};
  const errors = error.response.data?.errors ?? {};
  return Object.fromEntries(Object.entries(errors).map(([field, list]) => [field, list?.[0] ?? ""]));
};

export const firstFieldError = (error) => Object.values(fieldErrors(error))[0] || "";
