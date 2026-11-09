import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { isAdminUser } from "../../utils/roles";

const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const location = useLocation();

  // Not signed in → login, then return here
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Signed in but not an admin → back to the store
  if (!isAdminUser(user)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;