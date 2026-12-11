import { Navigate } from 'react-router-dom';
import usePermission from '../hooks/usePermission';

// Hides a whole admin page from staff who lack the permission (the API still enforces it)
const PermissionRoute = ({ need, children }) => {
  const { hasPermission } = usePermission();
  return hasPermission(need) ? children : <Navigate to="/admin" replace />;
};

export default PermissionRoute;