/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from '../components/common/Loader';

// Lazy load page views to support fast initial bundles
const Login = React.lazy(() => import('../pages/Login/Login'));
const Dashboard = React.lazy(() => import('../pages/Dashboard/Dashboard'));
const Employees = React.lazy(() => import('../pages/Employees/Employees'));
const Suppliers = React.lazy(() => import('../pages/Suppliers/Suppliers'));
const RawMaterials = React.lazy(() => import('../pages/RawMaterials/RawMaterials'));
const Inventory = React.lazy(() => import('../pages/Inventory/Inventory'));
const Products = React.lazy(() => import('../pages/Products/Products'));
const Production = React.lazy(() => import('../pages/Production/Production'));
const Customers = React.lazy(() => import('../pages/Customers/Customers'));
const Orders = React.lazy(() => import('../pages/Orders/Orders'));
const Reports = React.lazy(() => import('../pages/Reports/Reports'));
const Settings = React.lazy(() => import('../pages/Settings/Settings'));

// Layout
const DashboardLayout = React.lazy(() => import('../components/layout/DashboardLayout'));

// Authentication Protection Guard Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state } = useAuth();

  if (state.loading) {
    return <Loader message="Verifying corporate security sessions..." height="100vh" />;
  }

  if (!state.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <React.Suspense fallback={<Loader message="Buffering workspace modules..." />}>
      <DashboardLayout>{children}</DashboardLayout>
    </React.Suspense>
  );
};

export const AppRoutes: React.FC = () => {
  const { state } = useAuth();

  return (
    <React.Suspense fallback={<Loader message="Establishing system routing protocols..." height="100vh" />}>
      <Routes>
        {/* Public Route */}
        <Route
          path="/login"
          element={
            state.isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login />
            )
          }
        />

        {/* Private Protected Workspace Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/employees"
          element={
            <ProtectedRoute>
              <Employees />
            </ProtectedRoute>
          }
        />
        <Route
          path="/suppliers"
          element={
            <ProtectedRoute>
              <Suppliers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/raw-materials"
          element={
            <ProtectedRoute>
              <RawMaterials />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute>
              <Inventory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          }
        />
        <Route
          path="/production"
          element={
            <ProtectedRoute>
              <Production />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <Customers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* Fallbacks */}
        <Route
          path="*"
          element={<Navigate to={state.isAuthenticated ? "/dashboard" : "/login"} replace />}
        />
      </Routes>
    </React.Suspense>
  );
};
export default AppRoutes;
