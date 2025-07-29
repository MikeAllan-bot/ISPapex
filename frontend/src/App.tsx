import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import CustomerLogin from './pages/CustomerLogin'
import Customers from './pages/Customers'
import CustomerNew from './pages/CustomerNew'
import CustomerEdit from './pages/CustomerEdit'
import CustomerDetails from './pages/CustomerDetails'
import ServicePlans from './pages/ServicePlans'
import Payments from './pages/Payments'
import PaymentAnalytics from './pages/PaymentAnalytics'
import CustomerPaymentPortal from './pages/CustomerPaymentPortal'
import UserManagement from './pages/UserManagement'
import ActivityLogs from './pages/ActivityLogs'
import SystemConfiguration from './pages/SystemConfiguration'
import NotificationCenter from './pages/NotificationCenter'
import SMSSettings from './pages/SMSSettings'
import EmailSettings from './pages/EmailSettings'
import WhatsAppSettings from './pages/WhatsAppSettings'
import Routers from './pages/Routers'
import Settings from './pages/Settings'
import DataInitializer from './components/common/DataInitializer'
import { useAuthStore } from './store/authStore'

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <div className="min-h-screen bg-slate-900">
      <DataInitializer />
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" replace />}
        />

        {/* Customer Login (public access) */}
        <Route path="/customer-login" element={<CustomerLogin />} />

        {/* Customer Payment Portal (protected by customer auth) */}
        <Route path="/customer-portal" element={<CustomerPaymentPortal />} />

        {/* Protected routes */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />

          {/* Customer routes */}
          <Route path="customers" element={<Customers />} />
          <Route path="customers/new" element={<CustomerNew />} />
          <Route path="customers/:id" element={<CustomerDetails />} />
          <Route path="customers/:id/edit" element={<CustomerEdit />} />

          {/* Payment routes */}
          <Route path="payments" element={<Payments />} />
          <Route path="payment-analytics" element={<PaymentAnalytics />} />

          {/* Service Plans */}
          <Route path="service-plans" element={<ServicePlans />} />

          {/* Phase 6: Admin Dashboard Components */}
          <Route path="user-management" element={<UserManagement />} />
          <Route path="activity-logs" element={<ActivityLogs />} />
          <Route path="system-configuration" element={<SystemConfiguration />} />
          <Route path="notification-center" element={<NotificationCenter />} />
          <Route path="sms-settings" element={<SMSSettings />} />
          <Route path="email-settings" element={<EmailSettings />} />
          <Route path="whatsapp-settings" element={<WhatsAppSettings />} />

          {/* Other routes */}
          <Route path="routers" element={<Routers />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  )
}

export default App 