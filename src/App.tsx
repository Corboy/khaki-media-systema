import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/shared/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import StudioDashboard from './pages/studio/StudioDashboard';
import StudioClients from './pages/studio/StudioClients';
import StudioProjects from './pages/studio/StudioProjects';
import StudioBookings from './pages/studio/StudioBookings';
import StudioPayments from './pages/studio/StudioPayments';
import TimberDashboard from './pages/timber/TimberDashboard';
import TimberInventory from './pages/timber/TimberInventory';
import TimberCustomers from './pages/timber/TimberCustomers';
import TimberOrders from './pages/timber/TimberOrders';
import TimberPayments from './pages/timber/TimberPayments';
import TransportDashboard from './pages/transport/TransportDashboard';
import TransportVehicles from './pages/transport/TransportVehicles';
import TransportDrivers from './pages/transport/TransportDrivers';
import TransportReports from './pages/transport/TransportReports';
import TransportIncome from './pages/transport/TransportIncome';
import ReportsPage from './pages/reports/ReportsPage';
import SettingsPage from './pages/settings/SettingsPage';
import SuperAdminPage from './pages/superadmin/SuperAdminPage';



function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        {/* Executive Dashboard */}
        <Route index element={<DashboardPage />} />

        {/* Studio */}
        <Route path="studio" element={<ProtectedRoute module="STUDIO"><StudioDashboard /></ProtectedRoute>} />
        <Route path="studio/clients" element={<ProtectedRoute module="STUDIO"><StudioClients /></ProtectedRoute>} />
        <Route path="studio/projects" element={<ProtectedRoute module="STUDIO"><StudioProjects /></ProtectedRoute>} />
        <Route path="studio/bookings" element={<ProtectedRoute module="STUDIO"><StudioBookings /></ProtectedRoute>} />
        <Route path="studio/payments" element={<ProtectedRoute module="STUDIO"><StudioPayments /></ProtectedRoute>} />

        {/* Timber */}
        <Route path="timber" element={<ProtectedRoute module="TIMBER"><TimberDashboard /></ProtectedRoute>} />
        <Route path="timber/customers" element={<ProtectedRoute module="TIMBER"><TimberCustomers /></ProtectedRoute>} />
        <Route path="timber/inventory" element={<ProtectedRoute module="TIMBER"><TimberInventory /></ProtectedRoute>} />
        <Route path="timber/orders" element={<ProtectedRoute module="TIMBER"><TimberOrders /></ProtectedRoute>} />
        <Route path="timber/payments" element={<ProtectedRoute module="TIMBER"><TimberPayments /></ProtectedRoute>} />

        {/* Transport */}
        <Route path="transport" element={<ProtectedRoute module="TRANSPORT"><TransportDashboard /></ProtectedRoute>} />
        <Route path="transport/vehicles" element={<ProtectedRoute module="TRANSPORT"><TransportVehicles /></ProtectedRoute>} />
        <Route path="transport/drivers" element={<ProtectedRoute module="TRANSPORT"><TransportDrivers /></ProtectedRoute>} />
        <Route path="transport/reports" element={<ProtectedRoute module="TRANSPORT"><TransportReports /></ProtectedRoute>} />
        <Route path="transport/income" element={<ProtectedRoute module="TRANSPORT"><TransportIncome /></ProtectedRoute>} />

        {/* Reports & Settings */}
        <Route path="reports" element={<ProtectedRoute module="REPORTS"><ReportsPage /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

        {/* Super Admin (hidden) */}
        <Route
          path="admin"
          element={
            user?.role === 'SUPER_ADMIN' ? <SuperAdminPage /> : <Navigate to="/" replace />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
