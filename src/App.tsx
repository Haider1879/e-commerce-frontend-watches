import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { AdminAuthProvider } from '@/context/AdminAuthContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';

import { StorefrontLayout } from '@/components/layout/StorefrontLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { AdminProtectedRoute } from '@/components/layout/AdminProtectedRoute';

import { HomePage } from '@/pages/storefront/HomePage';
import { ProductListPage } from '@/pages/storefront/ProductListPage';
import { ProductDetailPage } from '@/pages/storefront/ProductDetailPage';
import { CartPage } from '@/pages/storefront/CartPage';
import { WishlistPage } from '@/pages/storefront/WishlistPage';
import { LoginPage } from '@/pages/storefront/LoginPage';
import { RegisterPage } from '@/pages/storefront/RegisterPage';
import { ForgotPasswordPage } from '@/pages/storefront/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/storefront/ResetPasswordPage';
import { AccountPage } from '@/pages/storefront/AccountPage';
import { CheckoutPage } from '@/pages/storefront/CheckoutPage';
import { OrdersListPage } from '@/pages/storefront/OrdersListPage';
import { OrderDetailPage } from '@/pages/storefront/OrderDetailPage';
import { ReturnsPage } from '@/pages/storefront/ReturnsPage';
import { NotFoundPage } from '@/pages/storefront/NotFoundPage';

import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminBrandsPage } from '@/pages/admin/AdminBrandsPage';
import { AdminCollectionsPage } from '@/pages/admin/AdminCollectionsPage';
import { AdminProductsPage } from '@/pages/admin/AdminProductsPage';
import { AdminVariantsPage } from '@/pages/admin/AdminVariantsPage';
import { AdminInventoryPage } from '@/pages/admin/AdminInventoryPage';
import { AdminLowStockPage } from '@/pages/admin/AdminLowStockPage';
import { AdminOrdersPage } from '@/pages/admin/AdminOrdersPage';
import { AdminOrderDetailPage } from '@/pages/admin/AdminOrderDetailPage';
import { AdminReturnsPage } from '@/pages/admin/AdminReturnsPage';
import { AdminCouponsPage } from '@/pages/admin/AdminCouponsPage';
import { AdminDeliveryFeePage } from '@/pages/admin/AdminDeliveryFeePage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminLoginAttemptsPage } from '@/pages/admin/AdminLoginAttemptsPage';
import { AdminPixelsPage } from '@/pages/admin/AdminPixelsPage';
import { AdminCronPage } from '@/pages/admin/AdminCronPage';
import { AdminNotificationsPage } from '@/pages/admin/AdminNotificationsPage';
import { AdminActivityLogPage } from '@/pages/admin/AdminActivityLogPage';
import { AdminLoginActivityPage } from '@/pages/admin/AdminLoginActivityPage';
import { AdminBackupPage } from '@/pages/admin/AdminBackupPage';
import { AdminAccountPage } from '@/pages/admin/AdminAccountPage';
import { AdminSiteSettingsPage } from '@/pages/admin/AdminSiteSettingsPage';
import { AdminPoliciesPage } from '@/pages/admin/AdminPoliciesPage';

function StorefrontProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>{children}</CartProvider>
    </AuthProvider>
  );
}

function AdminSection() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<AdminLoginPage />} />
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="collections" element={<AdminCollectionsPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="variants" element={<AdminVariantsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="low-stock" element={<AdminLowStockPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="returns" element={<AdminReturnsPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />
            <Route path="delivery-fee" element={<AdminDeliveryFeePage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="pixels" element={<AdminPixelsPage />} />
            <Route path="cron" element={<AdminCronPage />} />
            <Route path="site-settings" element={<AdminSiteSettingsPage />} />
            <Route path="policies" element={<AdminPoliciesPage />} />
            <Route path="notifications" element={<AdminNotificationsPage />} />
            <Route path="activity-log" element={<AdminActivityLogPage />} />
            <Route path="login-activity" element={<AdminLoginActivityPage />} />
            <Route path="account" element={<AdminAccountPage />} />

            <Route element={<AdminProtectedRoute requireSuperAdmin />}>
              <Route path="login-attempts" element={<AdminLoginAttemptsPage />} />
              <Route path="backup" element={<AdminBackupPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminAuthProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          {/* Storefront */}
          <Route
            element={
              <StorefrontProviders>
                <StorefrontLayout />
              </StorefrontProviders>
            }
          >
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductListPage />} />
            <Route path="products/:slug" element={<ProductDetailPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password" element={<ResetPasswordPage />} />
            <Route path="cart" element={<CartPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="wishlist" element={<WishlistPage />} />
              <Route path="account" element={<AccountPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="orders" element={<OrdersListPage />} />
              <Route path="orders/:id" element={<OrderDetailPage />} />
              <Route path="returns" element={<ReturnsPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin (separate provider tree — different auth/tokens) */}
          <Route path="/admin/*" element={<AdminSection />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}
