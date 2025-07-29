import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Wifi,
  CreditCard,
  Router,
  Settings,
  Activity,
  Shield,
  Database,
  UserCog,
  Bell,
  MessageSquare,
  Mail,
  Smartphone
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

// Icon components
const DashboardIcon = ({ className }: { className?: string }) => (
  <LayoutDashboard className={className} />
)

const CustomersIcon = ({ className }: { className?: string }) => (
  <Users className={className} />
)

const ServicePlansIcon = ({ className }: { className?: string }) => (
  <Wifi className={className} />
)

const PaymentsIcon = ({ className }: { className?: string }) => (
  <CreditCard className={className} />
)

const AnalyticsIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
)

const RoutersIcon = ({ className }: { className?: string }) => (
  <Router className={className} />
)

const SettingsIcon = ({ className }: { className?: string }) => (
  <Settings className={className} />
)

// Phase 6 Admin Icons
const UserManagementIcon = ({ className }: { className?: string }) => (
  <UserCog className={className} />
)

const ActivityLogsIcon = ({ className }: { className?: string }) => (
  <Activity className={className} />
)

const SystemConfigIcon = ({ className }: { className?: string }) => (
  <Database className={className} />
)

// Phase 7: Notification & Communication Icons
const NotificationCenterIcon = ({ className }: { className?: string }) => (
  <Bell className={className} />
)

const SMSSettingsIcon = ({ className }: { className?: string }) => (
  <Smartphone className={className} />
)

const EmailSettingsIcon = ({ className }: { className?: string }) => (
  <Mail className={className} />
)

const WhatsAppSettingsIcon = ({ className }: { className?: string }) => (
  <MessageSquare className={className} />
)

interface NavigationItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  requiredRole?: 'admin' | 'operator' | 'viewer'
}

const navigation: NavigationItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: DashboardIcon,
  },
  {
    name: 'Customers',
    href: '/customers',
    icon: CustomersIcon,
  },
  {
    name: 'Service Plans',
    href: '/service-plans',
    icon: ServicePlansIcon,
    requiredRole: 'operator',
  },
  {
    name: 'Payments',
    href: '/payments',
    icon: PaymentsIcon,
  },
  {
    name: 'Payment Analytics',
    href: '/payment-analytics',
    icon: AnalyticsIcon,
    requiredRole: 'operator',
  },
  {
    name: 'Routers',
    href: '/routers',
    icon: RoutersIcon,
    requiredRole: 'operator',
  },
  // Phase 6: Admin Dashboard Components
  {
    name: 'User Management',
    href: '/user-management',
    icon: UserManagementIcon,
    requiredRole: 'admin',
  },
  {
    name: 'Activity Logs',
    href: '/activity-logs',
    icon: ActivityLogsIcon,
    requiredRole: 'admin',
  },
  {
    name: 'System Config',
    href: '/system-configuration',
    icon: SystemConfigIcon,
    requiredRole: 'admin',
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: SettingsIcon,
    requiredRole: 'admin',
  },

  // Phase 7: Notifications & Communication
  {
    name: 'Notifications',
    href: '/notification-center',
    icon: NotificationCenterIcon,
    requiredRole: 'operator',
  },
  {
    name: 'SMS Settings',
    href: '/sms-settings',
    icon: SMSSettingsIcon,
    requiredRole: 'admin',
  },
  {
    name: 'Email Settings',
    href: '/email-settings',
    icon: EmailSettingsIcon,
    requiredRole: 'admin',
  },
  {
    name: 'WhatsApp Settings',
    href: '/whatsapp-settings',
    icon: WhatsAppSettingsIcon,
    requiredRole: 'admin',
  },
]

const Sidebar: React.FC = () => {
  const { user } = useAuthStore()

  // Helper function to check if user has required role
  const hasRequiredRole = (requiredRole?: string) => {
    if (!requiredRole) return true
    if (!user?.role) return false
    
    const roleHierarchy = { admin: 3, operator: 2, viewer: 1 }
    const userLevel = roleHierarchy[user.role as keyof typeof roleHierarchy] || 0
    const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0
    
    return userLevel >= requiredLevel
  }

  const filteredNavigation = navigation.filter(item => hasRequiredRole(item.requiredRole))

  return (
    <div className="flex flex-col w-64 h-screen bg-slate-800 border-r border-slate-700">
      {/* Logo */}
      <div className="flex items-center h-16 px-6 border-b border-slate-700 flex-shrink-0">
        <div className="flex items-center">
          <Shield className="h-8 w-8 text-blue-400" />
          <span className="ml-3 text-lg font-semibold text-white">ISP Admin</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {filteredNavigation.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-slate-700 hover:text-white'
                }`
              }
            >
              <Icon className="mr-3 h-5 w-5" />
              {item.name}
            </NavLink>
          )
        })}
      </nav>

      {/* User info */}
      <div className="border-t border-slate-700 p-4 flex-shrink-0">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 rounded-full bg-slate-600 flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </span>
            </div>
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-white">{user?.username || 'User'}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role || 'viewer'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar 