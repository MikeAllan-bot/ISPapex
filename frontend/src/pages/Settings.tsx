import React, { useState } from 'react'
import { 
  Settings as SettingsIcon, 
  Database, 
  Users, 
  Shield, 
  Save, 
  RotateCcw,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  HardDrive,
  Activity,
  Wifi,
  Plus,
  Edit,
  Eye,
  X,
  User,
  Clock
} from 'lucide-react'

interface SystemSettings {
  // Database Settings
  dbHost: string
  dbPort: number
  dbName: string
  dbUser: string
  dbPassword: string
  dbPoolSize: number
  
  // Security Settings
  jwtSecret: string
  jwtExpiryMinutes: number
  passwordMinLength: number
  sessionTimeout: number
  maxLoginAttempts: number
  
  // Backup Settings
  backupEnabled: boolean
  backupFrequency: string
  backupRetentionDays: number
  backupLocation: string
  
  // Notification Settings
  emailEnabled: boolean
  smsEnabled: boolean
  whatsappEnabled: boolean
  notificationEmail: string
  smsProvider: string
  
  // System Settings
  systemName: string
  systemTimezone: string
  systemLanguage: string
  maintenanceMode: boolean
  debugMode: boolean
  
  // Network Settings
  defaultGateway: string
  dnsPrimary: string
  dnsSecondary: string
  maxConcurrentUsers: number
}

interface AdminUser {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  role: 'admin' | 'operator' | 'viewer'
  isActive: boolean
  lastLogin: string
  createdAt: string
}

interface UserActivity {
  id: string
  userId: string
  username: string
  action: string
  description: string
  timestamp: string
  ipAddress: string
  userAgent: string
}

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('system')
  const [isLoading, setIsLoading] = useState(false)
  
  // User Management States
  const [showAddUserModal, setShowAddUserModal] = useState(false)
  const [showUserRolesModal, setShowUserRolesModal] = useState(false)
  const [showUserActivityModal, setShowUserActivityModal] = useState(false)
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([
    {
      id: '1',
      username: 'admin',
      email: 'admin@isp.com',
      firstName: 'Mike',
      lastName: 'Allan',
      role: 'admin',
      isActive: true,
      lastLogin: '2024-01-15T10:30:00Z',
      createdAt: '2024-01-01T00:00:00Z'
    },
    {
      id: '2',
      username: 'operator1',
      email: 'operator@isp.com',
      firstName: 'John',
      lastName: 'Doe',
      role: 'operator',
      isActive: true,
      lastLogin: '2024-01-14T15:45:00Z',
      createdAt: '2024-01-05T00:00:00Z'
    }
  ])
  const [userActivity] = useState<UserActivity[]>([
    {
      id: '1',
      userId: '1',
      username: 'admin',
      action: 'login',
      description: 'User logged in successfully',
      timestamp: '2024-01-15T10:30:00Z',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    {
      id: '2',
      userId: '1',
      username: 'admin',
      action: 'settings_update',
      description: 'Updated system settings',
      timestamp: '2024-01-15T09:15:00Z',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    {
      id: '3',
      userId: '2',
      username: 'operator1',
      action: 'customer_created',
      description: 'Created new customer: John Smith',
      timestamp: '2024-01-14T15:45:00Z',
      ipAddress: '192.168.1.101',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    }
  ])
  
  // New User Form State
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
    role: 'operator' as 'admin' | 'operator' | 'viewer'
  })
  const [settings, setSettings] = useState<SystemSettings>({
    // Database Settings
    dbHost: 'localhost',
    dbPort: 5432,
    dbName: 'isp_management',
    dbUser: 'isp_user',
    dbPassword: '********',
    dbPoolSize: 10,
    
    // Security Settings
    jwtSecret: '********',
    jwtExpiryMinutes: 30,
    passwordMinLength: 8,
    sessionTimeout: 60,
    maxLoginAttempts: 5,
    
    // Backup Settings
    backupEnabled: true,
    backupFrequency: 'daily',
    backupRetentionDays: 30,
    backupLocation: '/backups',
    
    // Notification Settings
    emailEnabled: true,
    smsEnabled: true,
    whatsappEnabled: false,
    notificationEmail: 'admin@isp.com',
    smsProvider: 'africas_talking',
    
    // System Settings
    systemName: 'ISP Management System',
    systemTimezone: 'Africa/Nairobi',
    systemLanguage: 'en',
    maintenanceMode: false,
    debugMode: false,
    
    // Network Settings
    defaultGateway: '192.168.1.1',
    dnsPrimary: '8.8.8.8',
    dnsSecondary: '8.8.4.4',
    maxConcurrentUsers: 100
  })

  const tabs = [
    { id: 'system', name: 'System', icon: SettingsIcon },
    { id: 'database', name: 'Database', icon: Database },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'backup', name: 'Backup', icon: HardDrive },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'network', name: 'Network', icon: Wifi },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'audit', name: 'Audit Logs', icon: Activity }
  ]

  const handleSave = async () => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      alert('Settings saved successfully!')
    } catch (error) {
      alert('Failed to save settings')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to default?')) {
      // Reset to default values
      alert('Settings reset to default values')
    }
  }

  // User Management Handlers
  const handleAddUser = async () => {
    if (newUser.password !== newUser.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    
    if (!newUser.username || !newUser.email || !newUser.firstName || !newUser.lastName) {
      alert('Please fill in all required fields')
      return
    }

    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const user: AdminUser = {
        id: Date.now().toString(),
        username: newUser.username,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role,
        isActive: true,
        lastLogin: '',
        createdAt: new Date().toISOString()
      }
      
      setAdminUsers([...adminUsers, user])
      
      // Reset form
      setNewUser({
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        password: '',
        confirmPassword: '',
        role: 'operator'
      })
      
      setShowAddUserModal(false)
      alert('User created successfully!')
    } catch (error) {
      alert('Failed to create user')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateUserRole = async (userId: string, newRole: string) => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setAdminUsers(adminUsers.map(user => 
        user.id === userId ? { ...user, role: newRole as 'admin' | 'operator' | 'viewer' } : user
      ))
      
      alert('User role updated successfully!')
    } catch (error) {
      alert('Failed to update user role')
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleUserStatus = async (userId: string) => {
    setIsLoading(true)
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500))
      
      setAdminUsers(adminUsers.map(user => 
        user.id === userId ? { ...user, isActive: !user.isActive } : user
      ))
      
      alert('User status updated successfully!')
    } catch (error) {
      alert('Failed to update user status')
    } finally {
      setIsLoading(false)
    }
  }

  const renderSystemSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            System Name
          </label>
          <input
            type="text"
            value={settings.systemName}
            onChange={(e) => setSettings({...settings, systemName: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Timezone
          </label>
          <select
            value={settings.systemTimezone}
            onChange={(e) => setSettings({...settings, systemTimezone: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Africa/Nairobi">Africa/Nairobi</option>
            <option value="Africa/Kampala">Africa/Kampala</option>
            <option value="Africa/Dar_es_Salaam">Africa/Dar_es_Salaam</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Language
          </label>
          <select
            value={settings.systemLanguage}
            onChange={(e) => setSettings({...settings, systemLanguage: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="en">English</option>
            <option value="sw">Kiswahili</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Max Concurrent Users
          </label>
          <input
            type="number"
            value={settings.maxConcurrentUsers}
            onChange={(e) => setSettings({...settings, maxConcurrentUsers: parseInt(e.target.value)})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-6">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={settings.maintenanceMode}
            onChange={(e) => setSettings({...settings, maintenanceMode: e.target.checked})}
            className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <span className="text-sm text-gray-300">Maintenance Mode</span>
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={settings.debugMode}
            onChange={(e) => setSettings({...settings, debugMode: e.target.checked})}
            className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <span className="text-sm text-gray-300">Debug Mode</span>
        </label>
      </div>
    </div>
  )

  const renderDatabaseSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Database Host
          </label>
          <input
            type="text"
            value={settings.dbHost}
            onChange={(e) => setSettings({...settings, dbHost: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Database Port
          </label>
          <input
            type="number"
            value={settings.dbPort}
            onChange={(e) => setSettings({...settings, dbPort: parseInt(e.target.value)})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Database Name
          </label>
          <input
            type="text"
            value={settings.dbName}
            onChange={(e) => setSettings({...settings, dbName: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Database User
          </label>
          <input
            type="text"
            value={settings.dbUser}
            onChange={(e) => setSettings({...settings, dbUser: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Database Password
          </label>
          <input
            type="password"
            value={settings.dbPassword}
            onChange={(e) => setSettings({...settings, dbPassword: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Connection Pool Size
          </label>
          <input
            type="number"
            value={settings.dbPoolSize}
            onChange={(e) => setSettings({...settings, dbPoolSize: parseInt(e.target.value)})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  )

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            JWT Secret Key
          </label>
          <input
            type="password"
            value={settings.jwtSecret}
            onChange={(e) => setSettings({...settings, jwtSecret: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            JWT Expiry (Minutes)
          </label>
          <input
            type="number"
            value={settings.jwtExpiryMinutes}
            onChange={(e) => setSettings({...settings, jwtExpiryMinutes: parseInt(e.target.value)})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Minimum Password Length
          </label>
          <input
            type="number"
            value={settings.passwordMinLength}
            onChange={(e) => setSettings({...settings, passwordMinLength: parseInt(e.target.value)})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Session Timeout (Minutes)
          </label>
          <input
            type="number"
            value={settings.sessionTimeout}
            onChange={(e) => setSettings({...settings, sessionTimeout: parseInt(e.target.value)})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Max Login Attempts
          </label>
          <input
            type="number"
            value={settings.maxLoginAttempts}
            onChange={(e) => setSettings({...settings, maxLoginAttempts: parseInt(e.target.value)})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  )

  const renderBackupSettings = () => (
    <div className="space-y-6">
      <div className="flex items-center">
        <input
          type="checkbox"
          checked={settings.backupEnabled}
          onChange={(e) => setSettings({...settings, backupEnabled: e.target.checked})}
          className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <span className="text-sm text-gray-300">Enable Automatic Backups</span>
      </div>
      
      {settings.backupEnabled && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Backup Frequency
            </label>
            <select
              value={settings.backupFrequency}
              onChange={(e) => setSettings({...settings, backupFrequency: e.target.value})}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="hourly">Hourly</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Retention Period (Days)
            </label>
            <input
              type="number"
              value={settings.backupRetentionDays}
              onChange={(e) => setSettings({...settings, backupRetentionDays: parseInt(e.target.value)})}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Backup Location
            </label>
            <input
              type="text"
              value={settings.backupLocation}
              onChange={(e) => setSettings({...settings, backupLocation: e.target.value})}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}
    </div>
  )

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={settings.emailEnabled}
            onChange={(e) => setSettings({...settings, emailEnabled: e.target.checked})}
            className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <Mail className="mr-2 h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-300">Enable Email Notifications</span>
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={settings.smsEnabled}
            onChange={(e) => setSettings({...settings, smsEnabled: e.target.checked})}
            className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <Smartphone className="mr-2 h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-300">Enable SMS Notifications</span>
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            checked={settings.whatsappEnabled}
            onChange={(e) => setSettings({...settings, whatsappEnabled: e.target.checked})}
            className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <MessageSquare className="mr-2 h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-300">Enable WhatsApp Notifications</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Notification Email
          </label>
          <input
            type="email"
            value={settings.notificationEmail}
            onChange={(e) => setSettings({...settings, notificationEmail: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            SMS Provider
          </label>
          <select
            value={settings.smsProvider}
            onChange={(e) => setSettings({...settings, smsProvider: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="africas_talking">Africa's Talking</option>
            <option value="twilio">Twilio</option>
            <option value="nexmo">Nexmo</option>
          </select>
        </div>
      </div>
    </div>
  )

  const renderNetworkSettings = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Default Gateway
          </label>
          <input
            type="text"
            value={settings.defaultGateway}
            onChange={(e) => setSettings({...settings, defaultGateway: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Primary DNS
          </label>
          <input
            type="text"
            value={settings.dnsPrimary}
            onChange={(e) => setSettings({...settings, dnsPrimary: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Secondary DNS
          </label>
          <input
            type="text"
            value={settings.dnsSecondary}
            onChange={(e) => setSettings({...settings, dnsSecondary: e.target.value})}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </div>
  )

  const renderUserManagement = () => (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex space-x-4">
        <button 
          onClick={() => setShowAddUserModal(true)}
          className="flex items-center bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Admin User
        </button>
        <button 
          onClick={() => setShowUserRolesModal(true)}
          className="flex items-center bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
        >
          <Edit className="mr-2 h-4 w-4" />
          Manage User Roles
        </button>
        <button 
          onClick={() => setShowUserActivityModal(true)}
          className="flex items-center bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
        >
          <Eye className="mr-2 h-4 w-4" />
          View User Activity
        </button>
      </div>

      {/* Users List */}
      <div className="bg-slate-700 rounded-lg p-4">
        <h3 className="text-lg font-medium text-white mb-4">Admin Users ({adminUsers.length})</h3>
        <div className="space-y-3">
          {adminUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between p-3 bg-slate-600 rounded-md">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 rounded-full bg-slate-500 flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-white font-medium">{user.firstName} {user.lastName}</div>
                  <div className="text-gray-400 text-sm">@{user.username} • {user.email}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  user.role === 'admin' ? 'bg-red-900 text-red-300' :
                  user.role === 'operator' ? 'bg-blue-900 text-blue-300' :
                  'bg-gray-900 text-gray-300'
                }`}>
                  {user.role}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  user.isActive ? 'bg-green-900 text-green-300' : 'bg-gray-900 text-gray-300'
                }`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )

  const renderAuditLogs = () => (
    <div className="space-y-6">
      <div className="bg-slate-700 rounded-lg p-4">
        <h3 className="text-lg font-medium text-white mb-4">Audit Logs</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Last Login Attempt</span>
            <span className="text-gray-400">2 hours ago</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Last Settings Change</span>
            <span className="text-gray-400">1 day ago</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300">Last Backup</span>
            <span className="text-gray-400">6 hours ago</span>
          </div>
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors">
            View Full Audit Log
          </button>
        </div>
      </div>
    </div>
  )

  const renderTabContent = () => {
    switch (activeTab) {
      case 'system': return renderSystemSettings()
      case 'database': return renderDatabaseSettings()
      case 'security': return renderSecuritySettings()
      case 'backup': return renderBackupSettings()
      case 'notifications': return renderNotificationSettings()
      case 'network': return renderNetworkSettings()
      case 'users': return renderUserManagement()
      case 'audit': return renderAuditLogs()
      default: return renderSystemSettings()
    }
  }

  // Modal Components
  const AddUserModal = () => (
    showAddUserModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md mx-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Add New Admin User</h2>
            <button
              onClick={() => setShowAddUserModal(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  value={newUser.firstName}
                  onChange={(e) => setNewUser({...newUser, firstName: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={newUser.lastName}
                  onChange={(e) => setNewUser({...newUser, lastName: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Username *
              </label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email *
              </label>
              <input
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Role
              </label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value as 'admin' | 'operator' | 'viewer'})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="viewer">Viewer</option>
                <option value="operator">Operator</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password *
              </label>
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Confirm Password *
              </label>
              <input
                type="password"
                value={newUser.confirmPassword}
                onChange={(e) => setNewUser({...newUser, confirmPassword: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setShowAddUserModal(false)}
              className="px-4 py-2 text-gray-300 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddUser}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </div>
      </div>
    )
  )

  const UserRolesModal = () => (
    showUserRolesModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-slate-800 rounded-lg p-6 w-full max-w-2xl mx-4 max-h-96 overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Manage User Roles</h2>
            <button
              onClick={() => setShowUserRolesModal(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="space-y-3">
            {adminUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-3 bg-slate-700 rounded-md">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-full bg-slate-500 flex items-center justify-center">
                    <User className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-medium">{user.firstName} {user.lastName}</div>
                    <div className="text-gray-400 text-sm">@{user.username}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <select
                    value={user.role}
                    onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                    className="px-3 py-1 bg-slate-600 border border-slate-500 rounded text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="operator">Operator</option>
                    <option value="admin">Admin</option>
                  </select>
                  
                  <button
                    onClick={() => handleToggleUserStatus(user.id)}
                    className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                      user.isActive 
                        ? 'bg-red-600 hover:bg-red-700 text-white' 
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex justify-end mt-6">
            <button
              onClick={() => setShowUserRolesModal(false)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  )

  const UserActivityModal = () => (
    showUserActivityModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-slate-800 rounded-lg p-6 w-full max-w-4xl mx-4 max-h-96 overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">User Activity Log</h2>
            <button
              onClick={() => setShowUserActivityModal(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="space-y-3">
            {userActivity.map((activity) => (
              <div key={activity.id} className="p-3 bg-slate-700 rounded-md">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="h-8 w-8 rounded-full bg-slate-500 flex items-center justify-center mt-1">
                      <User className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="text-white font-medium">{activity.username}</div>
                      <div className="text-gray-300">{activity.description}</div>
                      <div className="text-gray-400 text-sm mt-1">
                        <Clock className="inline h-3 w-3 mr-1" />
                        {new Date(activity.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      activity.action === 'login' ? 'bg-green-900 text-green-300' :
                      activity.action === 'settings_update' ? 'bg-blue-900 text-blue-300' :
                      'bg-orange-900 text-orange-300'
                    }`}>
                      {activity.action.replace('_', ' ')}
                    </div>
                    <div className="text-gray-400 text-xs mt-1">{activity.ipAddress}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex justify-end mt-6">
            <button
              onClick={() => setShowUserActivityModal(false)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  )

  return (
    <div className="text-white">
      {/* Header / Hero */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-blue-600/20 via-purple-600/10 to-transparent border border-slate-700 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center">
                <SettingsIcon className="h-6 w-6 text-blue-400 mr-2" />
                Settings
              </h1>
              <p className="mt-2 text-gray-400">Configure system settings and preferences</p>
            </div>
            <div className="hidden md:flex space-x-3">
              <button
                onClick={handleReset}
                className="flex items-center px-4 py-2 text-sm font-medium text-gray-300 bg-slate-800 hover:bg-slate-700 rounded-md border border-slate-700"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset to Default
              </button>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="flex items-center px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-md"
              >
                <Save className="mr-2 h-4 w-4" />
                {isLoading ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Modals */}
      <AddUserModal />
      <UserRolesModal />
      <UserActivityModal />
      
      {/* Main Layout */}
      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar Navigation */}
        <aside className="col-span-12 md:col-span-4 lg:col-span-3">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-3">
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center text-left px-3 py-3 rounded-lg transition-colors border ${
                      active
                        ? 'bg-slate-700/60 border-slate-600 text-white'
                        : 'bg-transparent border-transparent text-gray-300 hover:bg-slate-700/40 hover:border-slate-600'
                    }`}
                  >
                    <Icon className={`mr-3 h-5 w-5 ${active ? 'text-blue-400' : 'text-gray-400'}`} />
                    <span className="font-medium">{tab.name}</span>
                  </button>
                )
              })}
            </nav>
            {/* Mobile action buttons */}
            <div className="mt-4 md:hidden grid grid-cols-2 gap-2">
              <button
                onClick={handleReset}
                className="px-3 py-2 text-xs font-medium text-gray-300 bg-slate-800 hover:bg-slate-700 rounded-md border border-slate-700"
              >
                Reset
              </button>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-md"
              >
                Save
              </button>
            </div>
          </div>
        </aside>

        {/* Content */}
        <section className="col-span-12 md:col-span-8 lg:col-span-9">
          <div className="bg-slate-800 shadow-lg rounded-xl border border-slate-700">
            {/* Section header */}
            <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center">
                {(() => {
                  const current = tabs.find(t => t.id === activeTab)
                  if (!current) return null
                  const Icon = current.icon
                  return (
                    <>
                      <Icon className="mr-2 h-5 w-5 text-blue-400" />
                      <h2 className="text-lg font-semibold text-white">{current.name}</h2>
                    </>
                  )
                })()}
              </div>
              <div className="text-xs text-gray-400 hidden md:block">Make changes and click Save</div>
            </div>
            <div className="p-6">
              {renderTabContent()}
            </div>
            <div className="px-6 py-4 border-t border-slate-700 flex md:hidden items-center justify-end">
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-md"
              >
                <Save className="mr-2 h-4 w-4" />
                {isLoading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Settings
