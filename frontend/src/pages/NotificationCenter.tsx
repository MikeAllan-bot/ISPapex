import React, { useState, useEffect } from 'react'
import {
  Bell,
  Send,
  MessageSquare,
  Mail,
  Smartphone,
  Users,
  Settings,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Filter,
  Search,
  RefreshCw,
  Clock,
  CheckCircle,
  X,
  BarChart3
} from 'lucide-react'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface NotificationTemplate {
  id: string
  name: string
  type: 'sms' | 'email' | 'whatsapp' | 'push'
  category: 'payment_reminder' | 'service_alert' | 'welcome' | 'suspension' | 'marketing' | 'maintenance'
  subject?: string
  content: string
  variables: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
  usage_count: number
}

interface NotificationCampaign {
  id: string
  name: string
  type: 'sms' | 'email' | 'whatsapp'
  templateId: string
  targetAudience: string
  scheduleType: 'immediate' | 'scheduled' | 'recurring'
  scheduledAt?: string
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed' | 'paused'
  recipientCount: number
  sentCount: number
  deliveredCount: number
  failedCount: number
  createdAt: string
  createdBy: string
}

const NotificationCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [templates, setTemplates] = useState<NotificationTemplate[]>([])
  const [campaigns, setCampaigns] = useState<NotificationCampaign[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [showCreateTemplate, setShowCreateTemplate] = useState(false)
  const [showCreateCampaign, setShowCreateCampaign] = useState(false)

  // Mock data for templates
  const mockTemplates: NotificationTemplate[] = [
    {
      id: '1',
      name: 'Payment Reminder',
      type: 'sms',
      category: 'payment_reminder',
      content: 'Dear {{customer_name}}, your payment of {{amount}} is due on {{due_date}}. Please pay to avoid service interruption.',
      variables: ['customer_name', 'amount', 'due_date'],
      isActive: true,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-20T14:30:00Z',
      usage_count: 245
    },
    {
      id: '2',
      name: 'Welcome Email',
      type: 'email',
      category: 'welcome',
      subject: 'Welcome to ISP Connect Kenya!',
      content: 'Dear {{customer_name}}, welcome to our ISP service! Your account {{customer_code}} is now active. Login details: Username: {{username}}, Password: {{password}}',
      variables: ['customer_name', 'customer_code', 'username', 'password'],
      isActive: true,
      createdAt: '2024-01-10T09:15:00Z',
      updatedAt: '2024-01-25T16:45:00Z',
      usage_count: 89
    },
    {
      id: '3',
      name: 'Service Suspension Alert',
      type: 'whatsapp',
      category: 'suspension',
      content: 'Hi {{customer_name}}, your internet service has been suspended due to {{reason}}. Contact us to resolve: +254790820450',
      variables: ['customer_name', 'reason'],
      isActive: true,
      createdAt: '2024-01-12T11:30:00Z',
      updatedAt: '2024-01-22T08:20:00Z',
      usage_count: 56
    },
    {
      id: '4',
      name: 'Maintenance Notice',
      type: 'email',
      category: 'maintenance',
      subject: 'Scheduled Maintenance Notification',
      content: 'Dear {{customer_name}}, we will be performing maintenance on {{maintenance_date}} from {{start_time}} to {{end_time}}. Service may be temporarily unavailable.',
      variables: ['customer_name', 'maintenance_date', 'start_time', 'end_time'],
      isActive: false,
      createdAt: '2024-01-08T15:45:00Z',
      updatedAt: '2024-01-18T12:10:00Z',
      usage_count: 123
    }
  ]

  // Mock data for campaigns
  const mockCampaigns: NotificationCampaign[] = [
    {
      id: '1',
      name: 'Monthly Payment Reminders',
      type: 'sms',
      templateId: '1',
      targetAudience: 'customers_with_due_payments',
      scheduleType: 'recurring',
      status: 'sent',
      recipientCount: 245,
      sentCount: 245,
      deliveredCount: 238,
      failedCount: 7,
      createdAt: '2024-01-15T10:00:00Z',
      createdBy: 'Admin User'
    },
    {
      id: '2',
      name: 'New Customer Welcome',
      type: 'email',
      templateId: '2',
      targetAudience: 'new_customers',
      scheduleType: 'immediate',
      status: 'sending',
      recipientCount: 12,
      sentCount: 8,
      deliveredCount: 6,
      failedCount: 2,
      createdAt: '2024-01-20T14:30:00Z',
      createdBy: 'Operator User'
    },
    {
      id: '3',
      name: 'Service Upgrade Promotion',
      type: 'whatsapp',
      templateId: '3',
      targetAudience: 'basic_plan_customers',
      scheduleType: 'scheduled',
      scheduledAt: '2024-01-25T09:00:00Z',
      status: 'scheduled',
      recipientCount: 156,
      sentCount: 0,
      deliveredCount: 0,
      failedCount: 0,
      createdAt: '2024-01-22T16:15:00Z',
      createdBy: 'Admin User'
    }
  ]

  useEffect(() => {
    fetchNotificationData()
  }, [])

  const fetchNotificationData = async () => {
    try {
      setLoading(true)
      
      // Simulate API calls
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setTemplates(mockTemplates)
      setCampaigns(mockCampaigns)
    } catch (err) {
      console.error('Failed to fetch notification data:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: 'bg-green-900/30 text-green-300 border-green-500/30',
      inactive: 'bg-gray-900/30 text-gray-300 border-gray-500/30',
      draft: 'bg-blue-900/30 text-blue-300 border-blue-500/30',
      scheduled: 'bg-purple-900/30 text-purple-300 border-purple-500/30',
      sending: 'bg-yellow-900/30 text-yellow-300 border-yellow-500/30',
      sent: 'bg-green-900/30 text-green-300 border-green-500/30',
      failed: 'bg-red-900/30 text-red-300 border-red-500/30',
      paused: 'bg-orange-900/30 text-orange-300 border-orange-500/30',
      pending: 'bg-yellow-900/30 text-yellow-300 border-yellow-500/30',
      delivered: 'bg-green-900/30 text-green-300 border-green-500/30',
      read: 'bg-blue-900/30 text-blue-300 border-blue-500/30'
    }
    
    return statusColors[status as keyof typeof statusColors] || statusColors.inactive
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'sms':
        return <Smartphone className="w-4 h-4" />
      case 'email':
        return <Mail className="w-4 h-4" />
      case 'whatsapp':
        return <MessageSquare className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }

  const tabs = [
    { id: 'dashboard', name: 'Dashboard', icon: BarChart3 },
    { id: 'templates', name: 'Templates', icon: Edit3 },
    { id: 'campaigns', name: 'Campaigns', icon: Send },
    { id: 'history', name: 'History', icon: Clock },
    { id: 'settings', name: 'Settings', icon: Settings }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading notification center...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Notification Center</h1>
          <p className="mt-2 text-gray-400">
            Manage SMS, Email, and WhatsApp communications with your customers
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchNotificationData}
            className="p-2 rounded-lg border border-slate-600 text-gray-400 hover:text-white hover:border-slate-500"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowCreateTemplate(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Template
          </button>
          <button
            onClick={() => setShowCreateCampaign(true)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <Send className="w-4 h-4 mr-2" />
            New Campaign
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

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Send className="h-8 w-8 text-blue-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Messages Sent</p>
                  <p className="text-2xl font-bold text-white">1,247</p>
                  <p className="text-sm text-green-400">+12% this month</p>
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
                  <p className="text-2xl font-bold text-white">96.8%</p>
                  <p className="text-sm text-green-400">+2.1% this month</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-purple-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Active Templates</p>
                  <p className="text-2xl font-bold text-white">{templates.filter(t => t.isActive).length}</p>
                  <p className="text-sm text-gray-400">of {templates.length} total</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Bell className="h-8 w-8 text-orange-400" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-400">Active Campaigns</p>
                  <p className="text-2xl font-bold text-white">
                    {campaigns.filter(c => c.status === 'sending' || c.status === 'scheduled').length}
                  </p>
                  <p className="text-sm text-orange-400">running now</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Campaigns */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Recent Campaigns</h3>
              <div className="space-y-4">
                {campaigns.slice(0, 3).map((campaign) => (
                  <div key={campaign.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getTypeIcon(campaign.type)}
                      <div>
                        <p className="text-sm font-medium text-white">{campaign.name}</p>
                        <p className="text-xs text-gray-400">
                          {campaign.sentCount}/{campaign.recipientCount} sent
                        </p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(campaign.status)}`}>
                      {campaign.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Message Types Distribution */}
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Message Distribution</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Smartphone className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-300">SMS</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-slate-700 rounded-full h-2">
                      <div className="bg-blue-400 h-2 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                    <span className="text-sm text-gray-400">65%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300">Email</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-slate-700 rounded-full h-2">
                      <div className="bg-green-400 h-2 rounded-full" style={{ width: '25%' }}></div>
                    </div>
                    <span className="text-sm text-gray-400">25%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-300">WhatsApp</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-slate-700 rounded-full h-2">
                      <div className="bg-purple-400 h-2 rounded-full" style={{ width: '10%' }}></div>
                    </div>
                    <span className="text-sm text-gray-400">10%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Templates Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          {/* Search and Filter */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="sms">SMS</option>
                <option value="email">Email</option>
                <option value="whatsapp">WhatsApp</option>
              </select>

              <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <Filter className="w-4 h-4 mr-2 inline" />
                Filter
              </button>
            </div>
          </div>

          {/* Templates List */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Template
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Usage
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {templates.map((template) => (
                    <tr key={template.id} className="hover:bg-slate-700/50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-white">{template.name}</div>
                          <div className="text-sm text-gray-400 truncate max-w-xs">
                            {template.content}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getTypeIcon(template.type)}
                          <span className="ml-2 text-sm text-gray-300 capitalize">{template.type}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-300 capitalize">
                          {template.category.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                        {template.usage_count} times
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(template.isActive ? 'active' : 'inactive')}`}>
                          {template.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Template/Campaign Creation Modals would go here */}
      {(showCreateTemplate || showCreateCampaign) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-lg border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">
                  {showCreateTemplate ? 'Create New Template' : 'Create New Campaign'}
                </h3>
                <button
                  onClick={() => {
                    setShowCreateTemplate(false)
                    setShowCreateCampaign(false)
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <p className="text-gray-400">
                  {showCreateTemplate ? 'Template' : 'Campaign'} creation form would go here...
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowCreateTemplate(false)
                      setShowCreateCampaign(false)
                    }}
                    className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      alert(`${showCreateTemplate ? 'Template' : 'Campaign'} would be created here`)
                      setShowCreateTemplate(false)
                      setShowCreateCampaign(false)
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Create
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationCenter 