import React, { useState, useEffect } from 'react'
import { useActivityLogStore } from '../store/activityLogStore'
import {
  Activity,
  User,
  Shield,
  DollarSign,
  Wifi,
  FileText,
  Settings,
  AlertTriangle,
  CheckCircle,
  Search,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Smartphone,
  Server,
  Database
} from 'lucide-react'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface ActivityLog {
  id: string
  timestamp: string
  userId: string | null
  userName: string | null
  userRole: string | null
  action: string
  entityType: string
  entityId: string | null
  entityName: string | null
  description: string
  ipAddress: string
  userAgent: string
  severity: 'info' | 'warning' | 'error' | 'success'
  metadata?: Record<string, any>
  source: 'web' | 'api' | 'system' | 'mobile'
}

interface ActivityFilter {
  dateRange: string
  userFilter: string
  entityFilter: string
  severityFilter: string
  sourceFilter: string
  actionFilter: string
}

const ActivityLogs: React.FC = () => {
  const activityStore = useActivityLogStore()
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [_error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<ActivityFilter>({
    dateRange: 'today',
    userFilter: 'all',
    entityFilter: 'all',
    severityFilter: 'all',
    sourceFilter: 'all',
    actionFilter: 'all'
  })
  const [_currentPage, _setCurrentPage] = useState(1)
  const [_pageSize] = useState(50)

  // Mock baseline entries (seeded once if empty)
  const mockLogs: ActivityLog[] = [
    {
      id: '1',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      userId: 'admin',
      userName: 'System Admin',
      userRole: 'admin',
      action: 'customer_created',
      entityType: 'customer',
      entityId: 'cust_001',
      entityName: 'John Doe',
      description: 'New customer registered with Premium Home plan',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      severity: 'success',
      source: 'web',
      metadata: { plan: 'Premium Home', location: 'Nairobi' }
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      userId: 'operator1',
      userName: 'John Operator',
      userRole: 'operator',
      action: 'payment_received',
      entityType: 'payment',
      entityId: 'pay_001',
      entityName: 'KES 2,500',
      description: 'M-Pesa payment received from customer Jane Smith',
      ipAddress: '192.168.1.105',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      severity: 'success',
      source: 'web',
      metadata: { amount: 2500, method: 'mpesa', transaction_id: 'OEI2AK4J60' }
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      userId: null,
      userName: 'System',
      userRole: null,
      action: 'service_suspended',
      entityType: 'customer_service',
      entityId: 'svc_001',
      entityName: 'Bob Wilson - Basic Plan',
      description: 'Service automatically suspended due to overdue payment',
      ipAddress: '127.0.0.1',
      userAgent: 'System/Automation',
      severity: 'warning',
      source: 'system',
      metadata: { days_overdue: 7, amount_due: 1500 }
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      userId: 'admin',
      userName: 'System Admin',
      userRole: 'admin',
      action: 'router_configured',
      entityType: 'router',
      entityId: 'router_001',
      entityName: 'MikroTik-Main',
      description: 'Router configuration updated with new user profiles',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      severity: 'info',
      source: 'web',
      metadata: { profiles_added: 3, profiles_updated: 2 }
    },
    {
      id: '5',
      timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      userId: 'viewer1',
      userName: 'Jane Viewer',
      userRole: 'viewer',
      action: 'login_failed',
      entityType: 'authentication',
      entityId: 'auth_001',
      entityName: 'Login Attempt',
      description: 'Failed login attempt - invalid credentials',
      ipAddress: '203.0.113.45',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X)',
      severity: 'error',
      source: 'mobile',
      metadata: { reason: 'invalid_password', attempts: 3 }
    },
    {
      id: '6',
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      userId: 'operator1',
      userName: 'John Operator',
      userRole: 'operator',
      action: 'invoice_generated',
      entityType: 'invoice',
      entityId: 'inv_001',
      entityName: 'INV-2024-001',
      description: 'Monthly invoice generated for customer Alice Brown',
      ipAddress: '192.168.1.105',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      severity: 'info',
      source: 'web',
      metadata: { amount: 3000, due_date: '2024-02-15', customer_id: 'cust_005' }
    }
  ]

  useEffect(() => {
    // seed baseline logs only once when store empty
    if (activityStore.logs.length === 0) {
      mockLogs.forEach((l) => activityStore.addLog({
        userId: l.userId,
        userName: l.userName,
        userRole: l.userRole,
        action: l.action,
        entityType: l.entityType,
        entityId: l.entityId,
        entityName: l.entityName,
        description: l.description,
        severity: l.severity,
        source: l.source,
        metadata: l.metadata
      }))
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    fetchActivityLogs()
  }, [filters, _currentPage, activityStore.logs])

  const fetchActivityLogs = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Simulate API call with filtering
      await new Promise(resolve => setTimeout(resolve, 300))

      // Load from store
      let filteredLogs = [...activityStore.logs]
      
      if (filters.severityFilter !== 'all') {
        filteredLogs = filteredLogs.filter(log => log.severity === filters.severityFilter)
      }
      
      if (filters.sourceFilter !== 'all') {
        filteredLogs = filteredLogs.filter(log => log.source === filters.sourceFilter)
      }
      
      if (filters.entityFilter !== 'all') {
        filteredLogs = filteredLogs.filter(log => log.entityType === filters.entityFilter)
      }
      
      setLogs(filteredLogs)
    } catch (err: any) {
      setError('Failed to fetch activity logs')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    fetchActivityLogs()
  }

  const handleExport = () => {
    // Create CSV content
    const csvContent = [
      ['Timestamp', 'User', 'Action', 'Entity', 'Description', 'IP Address', 'Severity'],
      ...logs.map(log => [
        log.timestamp,
        log.userName || 'System',
        log.action,
        log.entityType,
        log.description,
        log.ipAddress,
        log.severity
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `activity-logs-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const filteredLogs = logs.filter(log => {
    const searchLower = searchTerm.toLowerCase()
    return (
      log.description.toLowerCase().includes(searchLower) ||
      log.action.toLowerCase().includes(searchLower) ||
      log.entityType.toLowerCase().includes(searchLower) ||
      (log.userName && log.userName.toLowerCase().includes(searchLower)) ||
      (log.entityName && log.entityName.toLowerCase().includes(searchLower))
    )
  })

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'customer_created':
      case 'customer_updated':
        return <User className="w-4 h-4" />
      case 'payment_received':
      case 'payment_failed':
        return <DollarSign className="w-4 h-4" />
      case 'service_suspended':
      case 'service_activated':
        return <Wifi className="w-4 h-4" />
      case 'invoice_generated':
        return <FileText className="w-4 h-4" />
      case 'router_configured':
        return <Server className="w-4 h-4" />
      case 'login_success':
      case 'login_failed':
        return <Shield className="w-4 h-4" />
      case 'settings_updated':
        return <Settings className="w-4 h-4" />
      default:
        return <Activity className="w-4 h-4" />
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'success':
        return 'bg-green-900/30 text-green-300 border-green-500/30'
      case 'warning':
        return 'bg-yellow-900/30 text-yellow-300 border-yellow-500/30'
      case 'error':
        return 'bg-red-900/30 text-red-300 border-red-500/30'
      case 'info':
      default:
        return 'bg-blue-900/30 text-blue-300 border-blue-500/30'
    }
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'web':
        return <Eye className="w-3 h-3" />
      case 'mobile':
        return <Smartphone className="w-3 h-3" />
      case 'api':
        return <Database className="w-3 h-3" />
      case 'system':
        return <Server className="w-3 h-3" />
      default:
        return <Activity className="w-3 h-3" />
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return date.toLocaleString()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading activity logs...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Activity Logs</h1>
          <p className="mt-2 text-gray-400">
            Comprehensive audit trail of all system activities and user actions
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-2 rounded-lg border border-slate-600 text-gray-400 hover:text-white hover:border-slate-500 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExport}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-white">Filters & Search</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-blue-400 hover:text-blue-300 flex items-center"
          >
            <Filter className="w-4 h-4 mr-1" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search activities, users, entities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Advanced Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <select
              value={filters.dateRange}
              onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="all">All Time</option>
            </select>

            <select
              value={filters.severityFilter}
              onChange={(e) => setFilters(prev => ({ ...prev, severityFilter: e.target.value }))}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Severity</option>
              <option value="success">Success</option>
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="error">Error</option>
            </select>

            <select
              value={filters.sourceFilter}
              onChange={(e) => setFilters(prev => ({ ...prev, sourceFilter: e.target.value }))}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Sources</option>
              <option value="web">Web</option>
              <option value="mobile">Mobile</option>
              <option value="api">API</option>
              <option value="system">System</option>
            </select>

            <select
              value={filters.entityFilter}
              onChange={(e) => setFilters(prev => ({ ...prev, entityFilter: e.target.value }))}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Entities</option>
              <option value="customer">Customers</option>
              <option value="payment">Payments</option>
              <option value="invoice">Invoices</option>
              <option value="router">Routers</option>
              <option value="authentication">Auth</option>
              <option value="customer_service">Services</option>
            </select>

            <select
              value={filters.userFilter}
              onChange={(e) => setFilters(prev => ({ ...prev, userFilter: e.target.value }))}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Users</option>
              <option value="admin">Admins</option>
              <option value="operator">Operators</option>
              <option value="viewer">Viewers</option>
              <option value="system">System</option>
            </select>

            <button
              onClick={() => setFilters({
                dateRange: 'today',
                userFilter: 'all',
                entityFilter: 'all',
                severityFilter: 'all',
                sourceFilter: 'all',
                actionFilter: 'all'
              })}
              className="px-3 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Activity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Activity className="h-8 w-8 text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Activities</p>
              <p className="text-2xl font-bold text-white">{filteredLogs.length}</p>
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
              <p className="text-2xl font-bold text-white">
                {Math.round((filteredLogs.filter(l => l.severity === 'success').length / filteredLogs.length) * 100)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-8 w-8 text-orange-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Warnings</p>
              <p className="text-2xl font-bold text-white">
                {filteredLogs.filter(l => l.severity === 'warning').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <User className="h-8 w-8 text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Active Users</p>
              <p className="text-2xl font-bold text-white">
                {new Set(filteredLogs.filter(l => l.userId).map(l => l.userId)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg">
        <div className="p-6 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white">Activity Timeline</h3>
          <p className="text-sm text-gray-400 mt-1">
            Showing {filteredLogs.length} activities
          </p>
        </div>
        
        <div className="max-h-96 overflow-y-auto">
          {filteredLogs.length > 0 ? (
            <div className="divide-y divide-slate-700">
              {filteredLogs.map((log, _index) => (
                <div key={log.id} className="p-6 hover:bg-slate-700/30">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className={`p-2 rounded-full ${getSeverityBadge(log.severity)}`}>
                        {getActionIcon(log.action)}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium text-white">
                            {log.description}
                          </p>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getSeverityBadge(log.severity)}`}>
                            {log.severity}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-400">
                          <div className="flex items-center space-x-1">
                            {getSourceIcon(log.source)}
                            <span>{log.source}</span>
                          </div>
                          <span>•</span>
                          <span>{formatTimestamp(log.timestamp)}</span>
                        </div>
                      </div>
                      
                      <div className="mt-2 flex items-center space-x-4 text-sm text-gray-400">
                        <span>
                          <strong>User:</strong> {log.userName || 'System'}
                          {log.userRole && (
                            <span className="ml-1 text-xs text-blue-400">({log.userRole})</span>
                          )}
                        </span>
                        <span>•</span>
                        <span>
                          <strong>Entity:</strong> {log.entityType}
                          {log.entityName && (
                            <span className="ml-1">- {log.entityName}</span>
                          )}
                        </span>
                        <span>•</span>
                        <span>
                          <strong>IP:</strong> {log.ipAddress}
                        </span>
                      </div>
                      
                      {log.metadata && Object.keys(log.metadata).length > 0 && (
                        <div className="mt-3 p-3 bg-slate-900/50 rounded border border-slate-600">
                          <p className="text-xs font-medium text-gray-400 mb-2">Additional Details:</p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {Object.entries(log.metadata).map(([key, value]) => (
                              <div key={key}>
                                <span className="text-gray-400">{key}:</span>{' '}
                                <span className="text-white">{JSON.stringify(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Activity className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-white">No activities found</h3>
              <p className="mt-1 text-sm text-gray-400">
                Try adjusting your filters or search criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ActivityLogs 