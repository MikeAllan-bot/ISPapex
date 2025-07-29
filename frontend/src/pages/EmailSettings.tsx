import React, { useState, useEffect } from 'react'
import {
  Mail,
  Settings,
  Save,
  TestTube,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  RefreshCw,
  Shield,
  FileText,
  Edit3,
  Trash2,
  Plus,
  Send
} from 'lucide-react'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface EmailConfig {
  smtpHost: string
  smtpPort: number
  smtpSecurity: 'none' | 'ssl' | 'tls'
  smtpUsername: string
  smtpPassword: string
  fromEmail: string
  fromName: string
  replyToEmail: string
  enabled: boolean
  testMode: boolean
  maxDailyEmails: number
  enableTracking: boolean
}

interface EmailStats {
  totalSent: number
  deliveryRate: number
  openRate: number
  clickRate: number
  bounceRate: number
  monthlyUsage: number
  lastSent: string
}

interface EmailTemplate {
  id: string
  name: string
  subject: string
  content: string
  type: 'html' | 'text'
  category: string
  variables: string[]
  isActive: boolean
  createdAt: string
  usage_count: number
}

const EmailSettings: React.FC = () => {
  const [config, setConfig] = useState<EmailConfig | null>(null)
  const [stats, setStats] = useState<EmailStats | null>(null)
  const [templates, setTemplates] = useState<EmailTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [testEmail, setTestEmail] = useState('test@example.com')
  const [unsavedChanges, setUnsavedChanges] = useState(false)
  const [activeTab, setActiveTab] = useState('config')

  // Mock email configuration
  const mockConfig: EmailConfig = {
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpSecurity: 'tls',
    smtpUsername: 'noreply@ispconnect.co.ke',
    smtpPassword: 'your_app_password_here',
    fromEmail: 'noreply@ispconnect.co.ke',
    fromName: 'ISP Connect Kenya',
    replyToEmail: 'support@ispconnect.co.ke',
    enabled: true,
    testMode: false,
    maxDailyEmails: 1000,
    enableTracking: true
  }

  // Mock email statistics
  const mockStats: EmailStats = {
    totalSent: 2847,
    deliveryRate: 97.8,
    openRate: 24.5,
    clickRate: 3.2,
    bounceRate: 1.8,
    monthlyUsage: 456,
    lastSent: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
  }

  // Mock email templates
  const mockTemplates: EmailTemplate[] = [
    {
      id: '1',
      name: 'Welcome Email',
      subject: 'Welcome to ISP Connect Kenya!',
      content: `
        <h1>Welcome {{customer_name}}!</h1>
        <p>Thank you for choosing ISP Connect Kenya. Your account has been successfully created.</p>
        <p><strong>Account Details:</strong></p>
        <ul>
          <li>Customer ID: {{customer_code}}</li>
          <li>Service Plan: {{service_plan}}</li>
          <li>Username: {{username}}</li>
        </ul>
        <p>For support, contact us at support@ispconnect.co.ke</p>
      `,
      type: 'html',
      category: 'welcome',
      variables: ['customer_name', 'customer_code', 'service_plan', 'username'],
      isActive: true,
      createdAt: '2024-01-15T10:00:00Z',
      usage_count: 89
    },
    {
      id: '2',
      name: 'Payment Reminder',
      subject: 'Payment Due - {{customer_name}}',
      content: `
        Dear {{customer_name}},
        
        This is a reminder that your payment of {{amount}} is due on {{due_date}}.
        
        To avoid service interruption, please make your payment through:
        - M-Pesa: {{mpesa_number}}
        - Bank Transfer: {{bank_details}}
        
        Thank you for choosing ISP Connect Kenya.
        
        Best regards,
        ISP Connect Team
      `,
      type: 'text',
      category: 'payment_reminder',
      variables: ['customer_name', 'amount', 'due_date', 'mpesa_number', 'bank_details'],
      isActive: true,
      createdAt: '2024-01-12T14:30:00Z',
      usage_count: 245
    },
    {
      id: '3',
      name: 'Service Suspension Notice',
      subject: 'Service Suspension Notice - {{customer_name}}',
      content: `
        <h2>Service Suspension Notice</h2>
        <p>Dear {{customer_name}},</p>
        <p>Your internet service has been temporarily suspended due to {{reason}}.</p>
        <p><strong>Suspension Details:</strong></p>
        <ul>
          <li>Account: {{customer_code}}</li>
          <li>Reason: {{reason}}</li>
          <li>Date: {{suspension_date}}</li>
        </ul>
        <p>To restore your service, please contact our support team at {{support_phone}} or email support@ispconnect.co.ke</p>
      `,
      type: 'html',
      category: 'suspension',
      variables: ['customer_name', 'customer_code', 'reason', 'suspension_date', 'support_phone'],
      isActive: true,
      createdAt: '2024-01-10T09:15:00Z',
      usage_count: 34
    }
  ]

  const smtpProviders = [
    { name: 'Gmail', host: 'smtp.gmail.com', port: 587, security: 'tls' },
    { name: 'Outlook', host: 'smtp-mail.outlook.com', port: 587, security: 'tls' },
    { name: 'SendGrid', host: 'smtp.sendgrid.net', port: 587, security: 'tls' },
    { name: 'Mailgun', host: 'smtp.mailgun.org', port: 587, security: 'tls' },
    { name: 'Amazon SES', host: 'email-smtp.us-east-1.amazonaws.com', port: 587, security: 'tls' }
  ]

  useEffect(() => {
    fetchEmailConfiguration()
  }, [])

  const fetchEmailConfiguration = async () => {
    try {
      setLoading(true)
      
      // Simulate API calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setConfig(mockConfig)
      setStats(mockStats)
      setTemplates(mockTemplates)
    } catch (err) {
      console.error('Failed to fetch email configuration:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleConfigChange = (field: keyof EmailConfig, value: any) => {
    if (!config) return
    
    setConfig(prev => ({ ...prev!, [field]: value }))
    setUnsavedChanges(true)
  }

  const handleSaveConfiguration = async () => {
    if (!config) return

    try {
      setSaving(true)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      setUnsavedChanges(false)
      alert('Email configuration saved successfully!')
    } catch (err) {
      alert('Failed to save email configuration')
    } finally {
      setSaving(false)
    }
  }

  const handleTestEmail = async () => {
    if (!config || !testEmail) return

    try {
      setTesting(true)
      setTestResult(null)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulate success/failure
      const success = Math.random() > 0.15 // 85% success rate
      
      setTestResult({
        success,
        message: success 
          ? `Test email sent successfully to ${testEmail}` 
          : 'Failed to send test email. Please check your SMTP configuration.'
      })
    } catch (err) {
      setTestResult({
        success: false,
        message: 'Error sending test email'
      })
    } finally {
      setTesting(false)
    }
  }

  const handleQuickSetup = (provider: any) => {
    if (!config) return
    
    setConfig(prev => ({
      ...prev!,
      smtpHost: provider.host,
      smtpPort: provider.port,
      smtpSecurity: provider.security as 'none' | 'ssl' | 'tls'
    }))
    setUnsavedChanges(true)
  }

  const formatLastSent = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffHours < 1) return 'Less than an hour ago'
    if (diffHours < 24) return `${diffHours} hours ago`
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading email settings...</span>
      </div>
    )
  }

  if (!config || !stats) {
    return (
      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <p className="text-sm text-red-200">Failed to load email configuration</p>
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
          <h1 className="text-2xl font-bold text-white">Email Settings</h1>
          <p className="mt-2 text-gray-400">
            Configure SMTP settings and manage email communications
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
            onClick={fetchEmailConfiguration}
            className="p-2 rounded-lg border border-slate-600 text-gray-400 hover:text-white hover:border-slate-500"
          >
            <RefreshCw className="w-4 h-4" />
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
          {[
            { id: 'config', name: 'Configuration', icon: Settings },
            { id: 'templates', name: 'Templates', icon: FileText },
            { id: 'stats', name: 'Statistics', icon: Shield }
          ].map((tab) => {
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

      {/* Configuration Tab */}
      {activeTab === 'config' && (
        <div className="space-y-6">
          {/* Email Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Send className="h-8 w-8 text-blue-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Emails Sent</p>
                  <p className="text-2xl font-bold text-white">{stats.totalSent.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">{stats.monthlyUsage} this month</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-8 w-8 text-green-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Delivery Rate</p>
                  <p className="text-2xl font-bold text-white">{stats.deliveryRate}%</p>
                  <p className="text-sm text-green-400">Bounce: {stats.bounceRate}%</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Eye className="h-8 w-8 text-purple-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Open Rate</p>
                  <p className="text-2xl font-bold text-white">{stats.openRate}%</p>
                  <p className="text-sm text-purple-400">Click: {stats.clickRate}%</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Mail className="h-8 w-8 text-orange-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Last Sent</p>
                  <p className="text-2xl font-bold text-white">{formatLastSent(stats.lastSent)}</p>
                  <p className="text-sm text-gray-400">{config.maxDailyEmails - stats.monthlyUsage} remaining</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Setup */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Setup</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {smtpProviders.map((provider) => (
                <button
                  key={provider.name}
                  onClick={() => handleQuickSetup(provider)}
                  className="p-3 border border-slate-600 rounded-lg hover:border-slate-500 hover:bg-slate-700/50 transition-colors"
                >
                  <div className="text-center">
                    <div className="text-sm font-medium text-white">{provider.name}</div>
                    <div className="text-xs text-gray-400 mt-1">{provider.host}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* SMTP Configuration */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">SMTP Configuration</h3>
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    onChange={(e) => handleConfigChange('enabled', e.target.checked)}
                    className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="ml-2 text-sm text-gray-300">Enable Email Service</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.testMode}
                    onChange={(e) => handleConfigChange('testMode', e.target.checked)}
                    className="rounded border-slate-600 bg-slate-700 text-yellow-600 focus:ring-yellow-500"
                  />
                  <span className="ml-2 text-sm text-gray-300">Test Mode</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  SMTP Host
                </label>
                <input
                  type="text"
                  value={config.smtpHost}
                  onChange={(e) => handleConfigChange('smtpHost', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="smtp.gmail.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  SMTP Port
                </label>
                <input
                  type="number"
                  value={config.smtpPort}
                  onChange={(e) => handleConfigChange('smtpPort', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="587"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Security
                </label>
                <select
                  value={config.smtpSecurity}
                  onChange={(e) => handleConfigChange('smtpSecurity', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="none">None</option>
                  <option value="ssl">SSL</option>
                  <option value="tls">TLS</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={config.smtpUsername}
                  onChange={(e) => handleConfigChange('smtpUsername', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="username or email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={config.smtpPassword}
                    onChange={(e) => handleConfigChange('smtpPassword', e.target.value)}
                    className="w-full px-3 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="SMTP password or app password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Daily Email Limit
                </label>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={config.maxDailyEmails}
                  onChange={(e) => handleConfigChange('maxDailyEmails', parseInt(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  From Email
                </label>
                <input
                  type="email"
                  value={config.fromEmail}
                  onChange={(e) => handleConfigChange('fromEmail', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="noreply@yourdomain.com"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    From Name
                  </label>
                  <input
                    type="text"
                    value={config.fromName}
                    onChange={(e) => handleConfigChange('fromName', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Your Company Name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Reply-To Email
                  </label>
                  <input
                    type="email"
                    value={config.replyToEmail}
                    onChange={(e) => handleConfigChange('replyToEmail', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="support@yourdomain.com"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.enableTracking}
                  onChange={(e) => handleConfigChange('enableTracking', e.target.checked)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-300">Enable email tracking (open/click rates)</span>
              </div>
            </div>
          </div>

          {/* Test Email Section */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Test Email Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Test Email Address
                </label>
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="test@example.com"
                />
              </div>
              
              <div>
                <button
                  onClick={handleTestEmail}
                  disabled={testing || !config.enabled}
                  className="w-full inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {testing ? (
                    <LoadingSpinner size="small" />
                  ) : (
                    <TestTube className="w-4 h-4 mr-2" />
                  )}
                  {testing ? 'Sending...' : 'Send Test Email'}
                </button>
              </div>

              <div>
                {testResult && (
                  <div className={`flex items-center p-3 rounded-md ${
                    testResult.success 
                      ? 'bg-green-900/20 border border-green-500/30' 
                      : 'bg-red-900/20 border border-red-500/30'
                  }`}>
                    {testResult.success ? (
                      <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-400 mr-2" />
                    )}
                    <span className={`text-sm ${testResult.success ? 'text-green-200' : 'text-red-200'}`}>
                      {testResult.message}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Email Templates</h3>
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <Plus className="w-4 h-4 mr-2" />
              New Template
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {templates.map((template) => (
              <div key={template.id} className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-lg font-medium text-white">{template.name}</h4>
                    <p className="text-sm text-gray-400 capitalize">{template.category.replace('_', ' ')}</p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    template.isActive ? 'bg-green-900/30 text-green-300' : 'bg-gray-900/30 text-gray-300'
                  }`}>
                    {template.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-300 mb-1">Subject:</p>
                  <p className="text-sm text-gray-400">{template.subject}</p>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-400 line-clamp-3">
                    {template.content.replace(/<[^>]*>/g, '').substring(0, 100)}...
                  </p>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                  <span>Used {template.usage_count} times</span>
                  <span className="capitalize">{template.type}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button className="text-blue-400 hover:text-blue-300">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-green-400 hover:text-green-300">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button className="text-red-400 hover:text-red-300">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(template.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Information */}
      <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-blue-400 mt-0.5 mr-2 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-medium text-blue-200 mb-1">Email Best Practices:</h4>
            <ul className="text-xs text-blue-300 space-y-1">
              <li>• Use app passwords for Gmail and other providers that support 2FA</li>
              <li>• Test email delivery regularly to maintain good sender reputation</li>
              <li>• Include unsubscribe links in marketing emails for compliance</li>
              <li>• Monitor bounce rates and remove invalid email addresses</li>
              <li>• Use professional email templates with your branding</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EmailSettings 