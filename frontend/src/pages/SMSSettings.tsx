import React, { useState, useEffect } from 'react'
import {
  Save,
  TestTube,
  CheckCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  DollarSign,
  Clock,
  Send,
  RefreshCw,
  Globe,
  Shield
} from 'lucide-react'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface SMSConfig {
  provider: string
  apiKey: string
  username: string
  senderId: string
  enabled: boolean
  testMode: boolean
  webhookUrl: string
  rateLimit: number
  costPerSMS: number
  currency: string
}

interface SMSStats {
  totalSent: number
  totalCost: number
  successRate: number
  deliveryRate: number
  monthlyUsage: number
  remainingCredits: number
  lastSent: string
}

interface SMSProvider {
  id: string
  name: string
  description: string
  costPerSMS: number
  features: string[]
  supported: boolean
  logo?: string
}

const SMSSettings: React.FC = () => {
  const [config, setConfig] = useState<SMSConfig | null>(null)
  const [stats, setStats] = useState<SMSStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [testPhoneNumber, setTestPhoneNumber] = useState('+254712345678')
  const [unsavedChanges, setUnsavedChanges] = useState(false)

  // Mock SMS configuration
  const mockConfig: SMSConfig = {
    provider: 'africas_talking',
    apiKey: 'atsk_f8d7e6c5b4a3...',
    username: 'ispconnect',
    senderId: 'ISP_CONNECT',
    enabled: true,
    testMode: false,
    webhookUrl: 'https://your-domain.com/api/v1/notifications/sms/webhook',
    rateLimit: 100, // messages per minute
    costPerSMS: 1.50, // KES
    currency: 'KES'
  }

  // Mock SMS statistics
  const mockStats: SMSStats = {
    totalSent: 1247,
    totalCost: 1870.50,
    successRate: 96.8,
    deliveryRate: 94.2,
    monthlyUsage: 845,
    remainingCredits: 2500,
    lastSent: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }

  // SMS Provider options
  const smsProviders: SMSProvider[] = [
    {
      id: 'africas_talking',
      name: "Africa's Talking",
      description: 'Leading SMS gateway for African markets with competitive rates',
      costPerSMS: 1.50,
      features: ['Delivery Reports', 'Two-way SMS', 'Bulk SMS', 'Unicode Support'],
      supported: true
    },
    {
      id: 'twilio',
      name: 'Twilio',
      description: 'Global communication platform with reliable SMS delivery',
      costPerSMS: 3.20,
      features: ['Global Coverage', 'Two-way SMS', 'WhatsApp Integration', 'Voice Calls'],
      supported: true
    },
    {
      id: 'messagebird',
      name: 'MessageBird',
      description: 'European SMS provider with African coverage',
      costPerSMS: 2.80,
      features: ['Multi-channel', 'Voice', 'Verify API', 'Chat API'],
      supported: false
    },
    {
      id: 'bulksms',
      name: 'BulkSMS',
      description: 'Dedicated bulk SMS service with African focus',
      costPerSMS: 2.00,
      features: ['Bulk SMS', 'Two-way SMS', 'Opt-out Management', 'Scheduling'],
      supported: false
    }
  ]

  useEffect(() => {
    fetchSMSConfiguration()
  }, [])

  const fetchSMSConfiguration = async () => {
    try {
      setLoading(true)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setConfig(mockConfig)
      setStats(mockStats)
    } catch (err) {
      console.error('Failed to fetch SMS configuration:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleConfigChange = (field: keyof SMSConfig, value: any) => {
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
      alert('SMS configuration saved successfully!')
    } catch (err) {
      alert('Failed to save SMS configuration')
    } finally {
      setSaving(false)
    }
  }

  const handleTestSMS = async () => {
    if (!config || !testPhoneNumber) return

    try {
      setTesting(true)
      setTestResult(null)
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Simulate success/failure
      const success = Math.random() > 0.2 // 80% success rate
      
      setTestResult({
        success,
        message: success 
          ? `Test SMS sent successfully to ${testPhoneNumber}` 
          : 'Failed to send test SMS. Please check your configuration.'
      })
    } catch (err) {
      setTestResult({
        success: false,
        message: 'Error sending test SMS'
      })
    } finally {
      setTesting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 2
    }).format(amount)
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
        <span className="ml-3 text-gray-400">Loading SMS settings...</span>
      </div>
    )
  }

  if (!config || !stats) {
    return (
      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <p className="text-sm text-red-200">Failed to load SMS configuration</p>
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
          <h1 className="text-2xl font-bold text-white">SMS Settings</h1>
          <p className="mt-2 text-gray-400">
            Configure SMS gateway and manage text message communications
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
            onClick={fetchSMSConfiguration}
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

      {/* SMS Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Send className="h-8 w-8 text-blue-400" />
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
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Cost</p>
              <p className="text-2xl font-bold text-white">{formatCurrency(stats.totalCost)}</p>
              <p className="text-sm text-gray-400">{formatCurrency(config.costPerSMS)} per SMS</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Success Rate</p>
              <p className="text-2xl font-bold text-white">{stats.successRate}%</p>
              <p className="text-sm text-green-400">Delivery: {stats.deliveryRate}%</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Last Sent</p>
              <p className="text-2xl font-bold text-white">{formatLastSent(stats.lastSent)}</p>
              <p className="text-sm text-gray-400">{stats.remainingCredits} credits left</p>
            </div>
          </div>
        </div>
      </div>

      {/* Provider Selection */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">SMS Provider</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {smsProviders.map((provider) => (
            <div
              key={provider.id}
              className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                config.provider === provider.id
                  ? 'border-blue-500 bg-blue-900/20'
                  : provider.supported
                  ? 'border-slate-600 hover:border-slate-500'
                  : 'border-slate-700 opacity-50 cursor-not-allowed'
              }`}
              onClick={() => provider.supported && handleConfigChange('provider', provider.id)}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-white">{provider.name}</h4>
                <div className="flex items-center space-x-2">
                  {config.provider === provider.id && (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  )}
                  <span className="text-sm text-gray-400">{formatCurrency(provider.costPerSMS)}</span>
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-3">{provider.description}</p>
              <div className="flex flex-wrap gap-1">
                {provider.features.map((feature) => (
                  <span
                    key={feature}
                    className="inline-flex items-center px-2 py-1 rounded text-xs bg-slate-700 text-gray-300"
                  >
                    {feature}
                  </span>
                ))}
              </div>
              {!provider.supported && (
                <div className="mt-2 text-xs text-orange-400">Coming Soon</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Configuration Settings */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-white">Configuration</h3>
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => handleConfigChange('enabled', e.target.checked)}
                className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-300">Enable SMS Service</span>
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
              API Username
            </label>
            <input
              type="text"
              value={config.username}
              onChange={(e) => handleConfigChange('username', e.target.value)}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter API username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              API Key
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={config.apiKey}
                onChange={(e) => handleConfigChange('apiKey', e.target.value)}
                className="w-full px-3 py-2 pr-10 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter API key"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Sender ID
            </label>
            <input
              type="text"
              value={config.senderId}
              onChange={(e) => handleConfigChange('senderId', e.target.value.toUpperCase())}
              maxLength={11}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter sender ID (max 11 chars)"
            />
            <p className="text-xs text-gray-400 mt-1">
              Alphanumeric sender ID (e.g., ISP_CONNECT)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Rate Limit (per minute)
            </label>
            <input
              type="number"
              min="1"
              max="1000"
              value={config.rateLimit}
              onChange={(e) => handleConfigChange('rateLimit', parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="md:col-span-2">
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
                placeholder="https://your-domain.com/api/v1/notifications/sms/webhook"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              URL for receiving delivery reports and responses
            </p>
          </div>
        </div>
      </div>

      {/* Test SMS Section */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Test SMS Configuration</h3>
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
              placeholder="+254712345678"
            />
          </div>
          
          <div>
            <button
              onClick={handleTestSMS}
              disabled={testing || !config.enabled}
              className="w-full inline-flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {testing ? (
                <LoadingSpinner size="small" />
              ) : (
                <TestTube className="w-4 h-4 mr-2" />
              )}
              {testing ? 'Sending...' : 'Send Test SMS'}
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

      {/* Additional Information */}
      <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-blue-400 mt-0.5 mr-2 flex-shrink-0" />
          <div>
            <h4 className="text-sm font-medium text-blue-200 mb-1">SMS Best Practices:</h4>
            <ul className="text-xs text-blue-300 space-y-1">
              <li>• Use test mode during development to avoid charges</li>
              <li>• Implement rate limiting to prevent spam and reduce costs</li>
              <li>• Always include opt-out instructions in marketing messages</li>
              <li>• Monitor delivery rates and adjust configurations as needed</li>
              <li>• Keep messages under 160 characters to avoid multiple SMS charges</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SMSSettings 