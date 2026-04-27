/**
 * ProtectedRoute Component - Appwrite
 * Handles auth checks at the router level to prevent flash of unauthorized content
 */

import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { authService } from "@/integrations/appwrite/authService";
import { Loader2 } from "lucide-react";
import { getUserRoles } from "@/services";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
}

const ProtectedRoute = ({ children, requireAdmin = false }: ProtectedRouteProps) => {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const isMounted = true;

    const checkAuth = async () => {
      const user = await authService.getCurrentUser();

      if (!user) {
        if (isMounted) {
          setIsAuthenticated(false);
          setLoading(false);
        }
        return;
      }

      if (isMounted) setIsAuthenticated(true);

      if (requireAdmin) {
        const roles = await getUserRoles(user.$id);
        const isStaffOrAdmin = roles.some(
          (role) => role.role === "admin" || role.role === "staff"
        );

        if (isMounted) {
          setHasAccess(!!isStaffOrAdmin);
          setLoading(false);
        }
      } else {
        if (isMounted) {
          setHasAccess(true);
          setLoading(false);
        }
      }
    };

    checkAuth();
  }, [requireAdmin]);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !hasAccess) {
    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
