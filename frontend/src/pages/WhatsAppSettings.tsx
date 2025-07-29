import React, { useState, useEffect } from 'react'
import {
  MessageSquare,
  Settings,
  Save,
  TestTube,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  RefreshCw,
  Shield,
  Globe,
  FileText,
  Edit3,
  Trash2,
  Plus,
  Send,
  Clock,
  BarChart3
} from 'lucide-react'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface WhatsAppConfig {
  phoneNumberId: string
  accessToken: string
  webhookUrl: string
  verifyToken: string
  businessAccountId: string
  appId: string
  appSecret: string
  enabled: boolean
  testMode: boolean
  autoReply: boolean
  businessHours: {
    enabled: boolean
    start: string
    end: string
    timezone: string
  }
}

interface WhatsAppStats {
  totalSent: number
  deliveryRate: number
  readRate: number
  replyRate: number
  monthlyUsage: number
  activeChats: number
  lastSent: string
  businessVerified: boolean
}

interface WhatsAppTemplate {
  id: string
  name: string
  category: 'AUTHENTICATION' | 'MARKETING' | 'UTILITY'
  language: string
  status: 'APPROVED' | 'PENDING' | 'REJECTED' | 'DISABLED'
  content: {
    header?: {
      type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'DOCUMENT'
      text?: string
      example?: string
    }
    body: {
      text: string
      example?: string[]
    }
    footer?: {
      text: string
    }
    buttons?: Array<{
      type: 'QUICK_REPLY' | 'URL' | 'PHONE_NUMBER'
      text: string
      url?: string
      phone_number?: string
    }>
  }
  variables: string[]
  createdAt: string
  usage_count: number
}

const WhatsAppSettings: React.FC = () => {
  const [config, setConfig] = useState<WhatsAppConfig | null>(null)
  const [stats, setStats] = useState<WhatsAppStats | null>(null)
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [showTokens, setShowTokens] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [testPhoneNumber, setTestPhoneNumber] = useState('+254798765432')
  const [unsavedChanges, setUnsavedChanges] = useState(false)
  const [activeTab, setActiveTab] = useState('config')

  // Mock WhatsApp configuration
  const mockConfig: WhatsAppConfig = {
    phoneNumberId: '254790820450', // User's registered WhatsApp Business number
    accessToken: 'EAAOZBmVZC8wgBAJ...',
    webhookUrl: 'https://your-domain.com/api/v1/notifications/whatsapp/webhook',
    verifyToken: 'your_verify_token_here',
    businessAccountId: '102290129340398',
    appId: '797741518321483',
    appSecret: 'your_app_secret_here',
    enabled: true,
    testMode: false,
    autoReply: true,
    businessHours: {
      enabled: true,
      start: '08:00',
      end: '18:00',
      timezone: 'Africa/Nairobi'
    }
  }

  // Mock WhatsApp statistics
  const mockStats: WhatsAppStats = {
    totalSent: 1456,
    deliveryRate: 98.5,
    readRate: 87.2,
    replyRate: 34.6,
    monthlyUsage: 234,
    activeChats: 12,
    lastSent: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    businessVerified: true
  }

  // Mock WhatsApp templates
  const mockTemplates: WhatsAppTemplate[] = [
    {
      id: '1',
      name: 'payment_reminder',
      category: 'UTILITY',
      language: 'en',
      status: 'APPROVED',
      content: {
        body: {
          text: 'Hi {{1}}, your payment of {{2}} is due on {{3}}. Pay now to avoid service interruption.',
          example: ['John Doe', 'KES 2,500', '2024-01-25']
        },
        footer: {
          text: 'ISP Connect Kenya'
        },
        buttons: [
          {
            type: 'QUICK_REPLY',
            text: 'Pay Now'
          },
          {
            type: 'QUICK_REPLY',
            text: 'Contact Support'
          }
        ]
      },
      variables: ['customer_name', 'amount', 'due_date'],
      createdAt: '2024-01-15T10:00:00Z',
      usage_count: 189
    },
    {
      id: '2',
      name: 'welcome_message',
      category: 'UTILITY',
      language: 'en',
      status: 'APPROVED',
      content: {
        header: {
          type: 'TEXT',
          text: 'Welcome to ISP Connect!'
        },
        body: {
          text: 'Hello {{1}}, welcome to ISP Connect Kenya! Your account {{2}} is now active. We\'re here to provide you with reliable internet service.',
          example: ['John Doe', 'CUST-202401-0025']
        },
        footer: {
          text: 'Need help? Reply to this message'
        },
        buttons: [
          {
            type: 'URL',
            text: 'View Account',
            url: 'https://portal.ispconnect.co.ke/account'
          }
        ]
      },
      variables: ['customer_name', 'customer_code'],
      createdAt: '2024-01-12T14:30:00Z',
      usage_count: 67
    },
    {
      id: '3',
      name: 'service_suspension',
      category: 'UTILITY',
      language: 'en',
      status: 'PENDING',
      content: {
        body: {
          text: 'Dear {{1}}, your internet service has been suspended due to {{2}}. Please contact us at {{3}} to resolve this issue.',
          example: ['John Doe', 'overdue payment', '+254700123456']
        },
        footer: {
          text: 'ISP Connect Kenya - Customer Service'
        }
      },
      variables: ['customer_name', 'reason', 'support_phone'],
      createdAt: '2024-01-18T09:20:00Z',
      usage_count: 23
    }
  ]

  useEffect(() => {
    fetchWhatsAppConfiguration()
  }, [])

  const fetchWhatsAppConfiguration = async () => {
    try {
      setLoading(true)
      
      // Simulate API calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setConfig(mockConfig)
      setStats(mockStats)
      setTemplates(mockTemplates)
    } catch (err) {
      console.error('Failed to fetch WhatsApp configuration:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleConfigChange = (field: string, value: any) => {
    if (!config) return
    
    if (field.includes('.')) {
      const [parent, child] = field.split('.')
      setConfig(prev => ({
        ...prev!,
        [parent]: {
          ...(prev as any)[parent],
          [child]: value
        }
      }))
    } else {
      setConfig(prev => ({ ...prev!, [field]: value }))
    }
    setUnsavedChanges(true)
  }

  const handleSaveConfiguration = async () => {
    if (!config) return

    try {
      setSaving(true)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      setUnsavedChanges(false)
      alert('WhatsApp configuration saved successfully!')
    } catch (err) {
      alert('Failed to save WhatsApp configuration')
    } finally {
      setSaving(false)
    }
  }

  const handleTestWhatsApp = async () => {
    if (!config || !testPhoneNumber) return

    try {
      setTesting(true)
      setTestResult(null)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulate success/failure
      const success = Math.random() > 0.25 // 75% success rate
      
      setTestResult({
        success,
        message: success 
          ? `Test WhatsApp message sent successfully to ${testPhoneNumber}` 
          : 'Failed to send test message. Please check your WhatsApp Business API configuration.'
      })
    } catch (err) {
      setTestResult({
        success: false,
        message: 'Error sending test WhatsApp message'
      })
    } finally {
      setTesting(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusColors = {
      APPROVED: 'bg-green-900/30 text-green-300 border-green-500/30',
      PENDING: 'bg-yellow-900/30 text-yellow-300 border-yellow-500/30',
      REJECTED: 'bg-red-900/30 text-red-300 border-red-500/30',
      DISABLED: 'bg-gray-900/30 text-gray-300 border-gray-500/30'
    }
    
    return statusColors[status as keyof typeof statusColors] || statusColors.DISABLED
  }

  const getCategoryBadge = (category: string) => {
    const categoryColors = {
      AUTHENTICATION: 'bg-blue-900/30 text-blue-300 border-blue-500/30',
      MARKETING: 'bg-purple-900/30 text-purple-300 border-purple-500/30',
      UTILITY: 'bg-gray-900/30 text-gray-300 border-gray-500/30'
    }
    
    return categoryColors[category as keyof typeof categoryColors] || categoryColors.UTILITY
  }

  const formatLastSent = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
    
    if (diffMinutes < 1) return 'Just now'
    if (diffMinutes < 60) return `${diffMinutes} minutes ago`
    const diffHours = Math.floor(diffMinutes / 60)
    if (diffHours < 24) return `${diffHours} hours ago`
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading WhatsApp settings...</span>
      </div>
    )
  }

  if (!config || !stats) {
    return (
      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <p className="text-sm text-red-200">Failed to load WhatsApp configuration</p>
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
          <h1 className="text-2xl font-bold text-white">WhatsApp Settings</h1>
          <p className="mt-2 text-gray-400">
            Configure WhatsApp Business API and manage messaging templates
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
            onClick={fetchWhatsAppConfiguration}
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
            { id: 'stats', name: 'Statistics', icon: BarChart3 }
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
          {/* WhatsApp Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Send className="h-8 w-8 text-green-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Messages Sent</p>
                  <p className="text-2xl font-bold text-white">{stats.totalSent.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">{stats.monthlyUsage} this month</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-8 w-8 text-blue-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Delivery Rate</p>
                  <p className="text-2xl font-bold text-white">{stats.deliveryRate}%</p>
                  <p className="text-sm text-blue-400">Read: {stats.readRate}%</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <MessageSquare className="h-8 w-8 text-purple-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Reply Rate</p>
                  <p className="text-2xl font-bold text-white">{stats.replyRate}%</p>
                  <p className="text-sm text-purple-400">{stats.activeChats} active chats</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-8 w-8 text-orange-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Last Sent</p>
                  <p className="text-2xl font-bold text-white">{formatLastSent(stats.lastSent)}</p>
                  <div className="flex items-center mt-1">
                    {stats.businessVerified ? (
                      <>
                        <CheckCircle className="w-3 h-3 text-green-400 mr-1" />
                        <span className="text-xs text-green-400">Verified</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3 h-3 text-yellow-400 mr-1" />
                        <span className="text-xs text-yellow-400">Unverified</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* API Configuration */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">WhatsApp Business API Configuration</h3>
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    onChange={(e) => handleConfigChange('enabled', e.target.checked)}
                    className="rounded border-slate-600 bg-slate-700 text-green-600 focus:ring-green-500"
                  />
                  <span className="ml-2 text-sm text-gray-300">Enable WhatsApp Service</span>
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
                  WhatsApp Business Phone Number ID
                </label>
                <input
                  type="text"
                  value={config.phoneNumberId}
                  onChange={(e) => handleConfigChange('phoneNumberId', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="254790820450"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Your registered WhatsApp Business phone number (without +)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Business Account ID
                </label>
                <input
                  type="text"
                  value={config.businessAccountId}
                  onChange={(e) => handleConfigChange('businessAccountId', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="102290129340398"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  App ID
                </label>
                <input
                  type="text"
                  value={config.appId}
                  onChange={(e) => handleConfigChange('appId', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="797741518321483"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  App Secret
                </label>
                <div className="relative">
                  <input
                    type={showTokens ? 'text' : 'password'}
                    value={config.appSecret}
                    onChange={(e) => handleConfigChange('appSecret', e.target.value)}
                    className="w-full px-3 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Your app secret"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTokens(!showTokens)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  >
                    {showTokens ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Access Token
                </label>
                <div className="relative">
                  <input
                    type={showTokens ? 'text' : 'password'}
                    value={config.accessToken}
                    onChange={(e) => handleConfigChange('accessToken', e.target.value)}
                    className="w-full px-3 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Your permanent access token"
                  />
                  <button
                    type="button"
                    onClick={() => setShowTokens(!showTokens)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                  >
                    {showTokens ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Webhook URL
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-slate-600 bg-slate-700 text-gray-400 text-sm">
                    <Globe className="w-4 h-4" />
                  </span>
                  <input
                    type="url"
                    value={config.webhookUrl}
                    onChange={(e) => handleConfigChange('webhookUrl', e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-r-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://your-domain.com/webhook"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Verify Token
                </label>
                <input
                  type="text"
                  value={config.verifyToken}
                  onChange={(e) => handleConfigChange('verifyToken', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Your webhook verify token"
                />
              </div>
            </div>
          </div>

          {/* Business Hours Configuration */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Business Hours & Auto-Reply</h3>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.businessHours.enabled}
                  onChange={(e) => handleConfigChange('businessHours.enabled', e.target.checked)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-300">Enable Business Hours</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Start Time
                </label>
                <input
                  type="time"
                  value={config.businessHours.start}
                  onChange={(e) => handleConfigChange('businessHours.start', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  End Time
                </label>
                <input
                  type="time"
                  value={config.businessHours.end}
                  onChange={(e) => handleConfigChange('businessHours.end', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Timezone
                </label>
                <select
                  value={config.businessHours.timezone}
                  onChange={(e) => handleConfigChange('businessHours.timezone', e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Africa/Nairobi">Africa/Nairobi</option>
                  <option value="UTC">UTC</option>
                  <option value="Africa/Cairo">Africa/Cairo</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={config.autoReply}
                    onChange={(e) => handleConfigChange('autoReply', e.target.checked)}
                    className="rounded border-slate-600 bg-slate-700 text-green-600 focus:ring-green-500"
                  />
                  <span className="ml-2 text-sm text-gray-300">Auto-Reply</span>
                </label>
              </div>
            </div>
          </div>

          {/* Test WhatsApp Section */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Test WhatsApp Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Test Phone Number
                </label>
                <input
                  type="tel"
                  value={testPhoneNumber}
                  onChange={(e) => setTestPhoneNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="+254798765432"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Test recipient number (messages sent from +254790820450)
                </p>
              </div>
              
              <div>
                <button
                  onClick={handleTestWhatsApp}
                  disabled={testing || !config.enabled}
                  className="w-full inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {testing ? (
                    <LoadingSpinner size="small" />
                  ) : (
                    <TestTube className="w-4 h-4 mr-2" />
                  )}
                  {testing ? 'Sending...' : 'Send Test Message'}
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
            <h3 className="text-lg font-semibold text-white">WhatsApp Message Templates</h3>
            <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <Plus className="w-4 h-4 mr-2" />
              New Template
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {templates.map((template) => (
              <div key={template.id} className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-medium text-white">{template.name}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getCategoryBadge(template.category)}`}>
                        {template.category}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusBadge(template.status)}`}>
                        {template.status}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm text-gray-400">{template.language}</span>
                </div>

                <div className="space-y-3 mb-4">
                  {template.content.header && (
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-sm font-medium text-gray-300 mb-1">Header:</p>
                      <p className="text-sm text-white">{template.content.header.text}</p>
                    </div>
                  )}

                  <div className="p-3 bg-slate-700/50 rounded-lg">
                    <p className="text-sm font-medium text-gray-300 mb-1">Body:</p>
                    <p className="text-sm text-white">{template.content.body.text}</p>
                  </div>

                  {template.content.footer && (
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-sm font-medium text-gray-300 mb-1">Footer:</p>
                      <p className="text-sm text-gray-400">{template.content.footer.text}</p>
                    </div>
                  )}

                  {template.content.buttons && template.content.buttons.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-300">Buttons:</p>
                      <div className="flex flex-wrap gap-2">
                        {template.content.buttons.map((button, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center px-2 py-1 bg-blue-900/30 border border-blue-500/30 rounded text-xs text-blue-300"
                          >
                            {button.text}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                  <span>Used {template.usage_count} times</span>
                  <span>{new Date(template.createdAt).toLocaleDateString()}</span>
                </div>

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
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Information */}
      <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-green-400 mt-0.5 mr-2 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-medium text-green-200 mb-1">WhatsApp Business API Guidelines:</h4>
            <ul className="text-xs text-green-300 space-y-1">
              <li>• Messages will be sent from your registered business number: +254790820450</li>
              <li>• Message templates must be approved by WhatsApp before use</li>
              <li>• Only use approved templates for outbound messaging</li>
              <li>• Respond to customer messages within 24 hours to maintain quality rating</li>
              <li>• Include opt-out instructions for marketing messages</li>
              <li>• Keep your business profile information up to date</li>
              <li>• Ensure your business number is verified and active</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WhatsAppSettings 