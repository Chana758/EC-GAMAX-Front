import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import authApi from "../../api/authApi";
import { updateProfile } from "../../features/auth/authSlice";

// The user saved at login can go stale (email confirmed, name or role changed by staff).
// Once per page load, ask the server for the current account and keep it.
// A 401 (expired session) is handled by the axios client, which signs out.
const RefreshUser = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((s) => s.auth.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;
    let alive = true;
    authApi
      .me()
      .then((res) => alive && res?.data && dispatch(updateProfile(res.data)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isAuthenticated, dispatch]);

  return null;
};

export default RefreshUser;
