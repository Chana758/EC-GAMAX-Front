import { useSelector } from "react-redux";

// What the signed-in staff member may do: the permission names of their role, sent by
// /auth/me (RefreshUser loads it on every visit). Admins can do everything.
// An older saved session without the list shows everything until the fresh account arrives;
// the API still checks every action, so this only decides what the menu and buttons show.
export default function usePermission() {
  const user = useSelector((s) => s.auth?.user);
  const roles = (user?.roles ?? []).map((r) => (typeof r === "string" ? r : r?.name));
  const isAdmin = roles.includes("admin") || roles.includes("super-admin");
  const list = Array.isArray(user?.permissions) ? user.permissions : null;

  const hasPermission = (code) => !code || isAdmin || list === null || list.includes(code);

  return { permission: list ?? [], hasPermission };
}
