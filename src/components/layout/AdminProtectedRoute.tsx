import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { Spinner } from '../ui/Spinner';

export function AdminProtectedRoute({ requireSuperAdmin = false }: { requireSuperAdmin?: boolean }) {
  const { isAuthenticated, isLoading, admin } = useAdminAuth();

  if (isLoading) return <Spinner className="min-h-[50vh]" />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  if (requireSuperAdmin && admin?.role !== 'super_admin') {
    return <Navigate to="/admin" replace />;
  }
  return <Outlet />;
}
