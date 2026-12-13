import { useAuth } from '../context/AuthContext.jsx';

/**
 * Renders children only when the current user's role is allowed.
 * For inline conditional UI (links, buttons), not route protection.
 */
export default function RoleGate({ roles, children, fallback = null }) {
  const { user } = useAuth();

  if (!user) return fallback;
  if (roles && roles.length > 0 && !roles.includes(user.role)) return fallback;

  return children;
}
