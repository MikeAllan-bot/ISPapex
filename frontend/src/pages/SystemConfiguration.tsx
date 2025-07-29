import React, { useState, useEffect } from 'react'
import {
  Settings,
  Save,
  Shield,
  Mail,
  Smartphone,
  DollarSign,
  Server,
  AlertTriangle,
  Eye,
  EyeOff,
  Upload,
  Download,
  Trash2,
  Bell,
  Wifi
} from 'lucide-react'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface SystemConfig {
  general: {
    companyName: string
    companyAddress: string
    companyPhone: string
    companyEmail: string
    timezone: string
    dateFormat: string
    currency: string
  }
  mpesa: {
    consumerKey: string
    consumerSecret: string
    passkey: string
    businessShortCode: string
    environment: 'sandbox' | 'production'
    callbackUrl: string
    enabled: boolean
  }
  email: {
    smtpHost: string
    smtpPort: number
    smtpUsername: string
    smtpPassword: string
    fromEmail: string
    fromName: string
    enabled: boolean
  }
  sms: {
    provider: string
    apiKey: string
    senderId: string
    enabled: boolean
  }
  security: {
    jwtExpiryHours: number
    passwordMinLength: number
    requireSpecialChars: boolean
    sessionTimeoutMinutes: number
    maxLoginAttempts: number
    lockoutDurationMinutes: number
    enableTwoFactor: boolean
  }
  billing: {
    invoicePrefix: string
    invoiceNumberLength: number
    paymentGraceDays: number
    autoSuspendEnabled: boolean
    reminderDaysBefore: number[]
    lateFeePercentage: number
    proRatedBilling: boolean
  }
  system: {
    maintenanceMode: boolean
    maintenanceMessage: string
    debugMode: boolean
    logLevel: string
    backupRetentionDays: number
    autoBackupEnabled: boolean
    autoBackupTime: string
  }
}

const SystemConfiguration: React.FC = () => {
  const [config, setConfig] = useState<SystemConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('general')
  const [showPasswords, setShowPasswords] = useState<{[key: string]: boolean}>({})
  const [unsavedChanges, setUnsavedChanges] = useState(false)

  // Mock configuration data
  const mockConfig: SystemConfig = {
    general: {
      companyName: 'ISP Connect Kenya',
      companyAddress: 'Nairobi, Kenya',
      companyPhone: '+254712345678',
      companyEmail: 'info@ispconnect.co.ke',
      timezone: 'Africa/Nairobi',
      dateFormat: 'dd/MM/yyyy',
      currency: 'KES'
    },
    mpesa: {
      consumerKey: 'your_consumer_key_here',
      consumerSecret: 'your_consumer_secret_here',
      passkey: 'your_passkey_here',
      businessShortCode: '174379',
      environment: 'sandbox',
      callbackUrl: 'https://yourdomain.com/api/v1/payments/mpesa/webhook',
      enabled: true
    },
    email: {
      smtpHost: 'smtp.gmail.com',
      smtpPort: 587,
      smtpUsername: 'noreply@ispconnect.co.ke',
      smtpPassword: 'your_email_password',
      fromEmail: 'noreply@ispconnect.co.ke',
      fromName: 'ISP Connect Kenya',
      enabled: true
    },
    sms: {
      provider: 'africas_talking',
      apiKey: 'your_sms_api_key',
      senderId: 'ISP_CONNECT',
      enabled: true
    },
    security: {
      jwtExpiryHours: 24,
      passwordMinLength: 8,
      requireSpecialChars: true,
      sessionTimeoutMinutes: 60,
      maxLoginAttempts: 5,
      lockoutDurationMinutes: 30,
      enableTwoFactor: false
    },
    billing: {
      invoicePrefix: 'INV',
      invoiceNumberLength: 6,
      paymentGraceDays: 7,
      autoSuspendEnabled: true,
      reminderDaysBefore: [7, 3, 1],
      lateFeePercentage: 5,
      proRatedBilling: true
    },
    system: {
      maintenanceMode: false,
      maintenanceMessage: 'System under maintenance. Please try again later.',
      debugMode: false,
      logLevel: 'INFO',
      backupRetentionDays: 30,
      autoBackupEnabled: true,
      autoBackupTime: '02:00'
    }
  }

  useEffect(() => {
    fetchConfiguration()
  }, [])

  const fetchConfiguration = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      setConfig(mockConfig)
    } catch (err: any) {
      setError('Failed to fetch system configuration')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveConfiguration = async () => {
    if (!config) return

    try {
      setSaving(true)
      setError(null)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      setUnsavedChanges(false)
      alert('Configuration saved successfully!')
    } catch (err: any) {
      setError('Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  const handleConfigChange = (section: keyof SystemConfig, field: string, value: any) => {
    if (!config) return

    setConfig(prev => ({
      ...prev!,
      [section]: {
        ...prev![section],
        [field]: value
      }
    }))
    setUnsavedChanges(true)
  }

  const togglePasswordVisibility = (field: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const handleTestConnection = async (type: string) => {
    alert(`Testing ${type} connection... (This would test the actual connection in a real implementation)`)
  }

  const handleBackup = async () => {
    alert('Creating system backup... (This would create an actual backup in a real implementation)')
  }

  const handleRestore = async () => {
    if (window.confirm('Are you sure you want to restore from backup? This will overwrite current settings.')) {
      alert('Restoring from backup... (This would restore from an actual backup in a real implementation)')
    }
  }

  const tabs = [
    { id: 'general', name: 'General', icon: Settings },
    { id: 'mpesa', name: 'M-Pesa', icon: Smartphone },
    { id: 'email', name: 'Email', icon: Mail },
    { id: 'sms', name: 'SMS', icon: Bell },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'billing', name: 'Billing', icon: DollarSign },
    { id: 'system', name: 'System', icon: Server }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading configuration...</span>
      </div>
    )
  }

  if (!config) {
    return (
      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <p className="text-sm text-red-200">{error}</p>
            <button 
              onClick={fetchConfiguration}
              className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">System Configuration</h1>
          <p className="mt-2 text-gray-400">
            Configure system settings, integrations, and preferences
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {unsavedChanges && (
            <span className="text-yellow-400 text-sm flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1" />
              Unsaved changes
            </span>
          )}
          <button
            onClick={handleBackup}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <Download className="w-4 h-4 mr-2" />
            Backup
          </button>
          <button
            onClick={handleSaveConfiguration}
            disabled={saving || !unsavedChanges}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <LoadingSpinner size="small" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-700">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-400'
                    : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.name}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Configuration Content */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        {/* General Settings */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white">General Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  value={config.general.companyName}
                  onChange={(e) => handleConfigChange('general', 'companyName', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Company Email
                </label>
                <input
                  type="email"
                  value={config.general.companyEmail}
                  onChange={(e) => handleConfigChange('general', 'companyEmail', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Company Phone
                </label>
                <input
                  type="tel"
                  value={config.general.companyPhone}
                  onChange={(e) => handleConfigChange('general', 'companyPhone', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Timezone
                </label>
                <select
                  value={config.general.timezone}
                  onChange={(e) => handleConfigChange('general', 'timezone', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Africa/Nairobi">Africa/Nairobi</option>
                  <option value="UTC">UTC</option>
                  <option value="Africa/Cairo">Africa/Cairo</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Currency
                </label>
                <select
                  value={config.general.currency}
                  onChange={(e) => handleConfigChange('general', 'currency', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="KES">KES - Kenyan Shilling</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Date Format
                </label>
                <select
                  value={config.general.dateFormat}
                  onChange={(e) => handleConfigChange('general', 'dateFormat', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="dd/MM/yyyy">DD/MM/YYYY</option>
                  <option value="MM/dd/yyyy">MM/DD/YYYY</option>
                  <option value="yyyy-MM-dd">YYYY-MM-DD</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Company Address
              </label>
              <textarea
                value={config.general.companyAddress}
                onChange={(e) => handleConfigChange('general', 'companyAddress', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* M-Pesa Settings */}
        {activeTab === 'mpesa' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">M-Pesa Configuration</h3>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleTestConnection('M-Pesa')}
                  className="inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                >
                  <Wifi className="w-4 h-4 mr-1" />
                  Test Connection
                </button>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.mpesa.enabled}
                    onChange={(e) => handleConfigChange('mpesa', 'enabled', e.target.checked)}
                    className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-300">Enable M-Pesa</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Consumer Key
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.consumerKey ? 'text' : 'password'}
                    value={config.mpesa.consumerKey}
                    onChange={(e) => handleConfigChange('mpesa', 'consumerKey', e.target.value)}
                    className="w-full px-3 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('consumerKey')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  >
                    {showPasswords.consumerKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Consumer Secret
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.consumerSecret ? 'text' : 'password'}
                    value={config.mpesa.consumerSecret}
                    onChange={(e) => handleConfigChange('mpesa', 'consumerSecret', e.target.value)}
                    className="w-full px-3 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('consumerSecret')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  >
                    {showPasswords.consumerSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Passkey
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.passkey ? 'text' : 'password'}
                    value={config.mpesa.passkey}
                    onChange={(e) => handleConfigChange('mpesa', 'passkey', e.target.value)}
                    className="w-full px-3 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => togglePasswordVisibility('passkey')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  >
                    {showPasswords.passkey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Business Short Code
                </label>
                <input
                  type="text"
                  value={config.mpesa.businessShortCode}
                  onChange={(e) => handleConfigChange('mpesa', 'businessShortCode', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Environment
                </label>
                <select
                  value={config.mpesa.environment}
                  onChange={(e) => handleConfigChange('mpesa', 'environment', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="production">Production</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Callback URL
                </label>
                <input
                  type="url"
                  value={config.mpesa.callbackUrl}
                  onChange={(e) => handleConfigChange('mpesa', 'callbackUrl', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-blue-400 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-blue-200 mb-1">Important Notes:</h4>
                  <ul className="text-xs text-blue-300 space-y-1">
                    <li>• Use Sandbox environment for testing and Production for live transactions</li>
                    <li>• Callback URL must be accessible from Safaricom's servers</li>
                    <li>• Ensure your SSL certificate is valid for production</li>
                    <li>• Business Short Code must be approved by Safaricom</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Settings */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white">Security Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  JWT Token Expiry (Hours)
                </label>
                <input
                  type="number"
                  min="1"
                  max="168"
                  value={config.security.jwtExpiryHours}
                  onChange={(e) => handleConfigChange('security', 'jwtExpiryHours', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Minimum Password Length
                </label>
                <input
                  type="number"
                  min="6"
                  max="32"
                  value={config.security.passwordMinLength}
                  onChange={(e) => handleConfigChange('security', 'passwordMinLength', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Session Timeout (Minutes)
                </label>
                <input
                  type="number"
                  min="15"
                  max="480"
                  value={config.security.sessionTimeoutMinutes}
                  onChange={(e) => handleConfigChange('security', 'sessionTimeoutMinutes', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Max Login Attempts
                </label>
                <input
                  type="number"
                  min="3"
                  max="10"
                  value={config.security.maxLoginAttempts}
                  onChange={(e) => handleConfigChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Lockout Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="120"
                  value={config.security.lockoutDurationMinutes}
                  onChange={(e) => handleConfigChange('security', 'lockoutDurationMinutes', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.security.requireSpecialChars}
                  onChange={(e) => handleConfigChange('security', 'requireSpecialChars', e.target.checked)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-300">Require special characters in passwords</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.security.enableTwoFactor}
                  onChange={(e) => handleConfigChange('security', 'enableTwoFactor', e.target.checked)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-300">Enable Two-Factor Authentication</span>
              </label>
            </div>
          </div>
        )}

        {/* System Settings */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-white">System Settings</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Log Level
                </label>
                <select
                  value={config.system.logLevel}
                  onChange={(e) => handleConfigChange('system', 'logLevel', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="DEBUG">DEBUG</option>
                  <option value="INFO">INFO</option>
                  <option value="WARNING">WARNING</option>
                  <option value="ERROR">ERROR</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Backup Retention (Days)
                </label>
                <input
                  type="number"
                  min="7"
                  max="365"
                  value={config.system.backupRetentionDays}
                  onChange={(e) => handleConfigChange('system', 'backupRetentionDays', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Auto Backup Time
                </label>
                <input
                  type="time"
                  value={config.system.autoBackupTime}
                  onChange={(e) => handleConfigChange('system', 'autoBackupTime', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.system.maintenanceMode}
                  onChange={(e) => handleConfigChange('system', 'maintenanceMode', e.target.checked)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-300">Enable Maintenance Mode</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.system.debugMode}
                  onChange={(e) => handleConfigChange('system', 'debugMode', e.target.checked)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-300">Enable Debug Mode</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.system.autoBackupEnabled}
                  onChange={(e) => handleConfigChange('system', 'autoBackupEnabled', e.target.checked)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-300">Enable Automatic Backups</span>
              </label>
            </div>

            {config.system.maintenanceMode && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Maintenance Message
                </label>
                <textarea
                  value={config.system.maintenanceMessage}
                  onChange={(e) => handleConfigChange('system', 'maintenanceMessage', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter the message to display during maintenance..."
                />
              </div>
            )}

            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-yellow-200 mb-1">System Management:</h4>
                  <div className="space-y-2">
                    <button
                      onClick={handleRestore}
                      className="mr-3 inline-flex items-center px-3 py-1 bg-orange-600 text-white rounded text-xs hover:bg-orange-700"
                    >
                      <Upload className="w-3 h-3 mr-1" />
                      Restore Backup
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm('Are you sure you want to clear all logs?')) {
                          alert('Logs cleared successfully!')
                        }
                      }}
                      className="inline-flex items-center px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Clear Logs
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SystemConfiguration 