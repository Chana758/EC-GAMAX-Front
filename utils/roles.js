// Must match the role names created in RolePermissionSeeder.php
export const ADMIN_ROLES = ["admin", "super-admin", "staff"];

export const isAdminUser = (user) =>
  (user?.roles ?? []).some((role) =>
    ADMIN_ROLES.includes(typeof role === "string" ? role : role?.name)
  );