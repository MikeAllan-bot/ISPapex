import React, { useEffect, useState, useCallback } from 'react'
import { 
  Users, 
  DollarSign, 
  FileText, 
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Calendar,
  Wifi,
  Activity,
  BarChart3,
  RefreshCw,
  Settings,
  Shield,
  Clock,
  Grid3X3,
  List,
  Filter,
  Bell,
  Server,
  Globe,
  Smartphone
} from 'lucide-react'
import { DashboardStats, BillingStats } from '../types'
import { dashboardAPI, billingAPI } from '../services/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface DashboardWidget {
  id: string
  title: string
  visible: boolean
  order: number
  size: 'small' | 'medium' | 'large'
}

interface RealtimeData {
  activeConnections: number
  currentBandwidth: number
  systemLoad: number
  lastUpdated: string
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [billingStats, setBillingStats] = useState<BillingStats | null>(null)
  const [realtimeData, setRealtimeData] = useState<RealtimeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [widgets, setWidgets] = useState<DashboardWidget[]>([
    { id: 'metrics', title: 'Key Metrics', visible: true, order: 1, size: 'large' },
    { id: 'billing', title: 'Billing Performance', visible: true, order: 2, size: 'large' },
    { id: 'realtime', title: 'Real-time Monitor', visible: true, order: 3, size: 'medium' },
    { id: 'performance', title: 'Business Performance', visible: true, order: 4, size: 'medium' },
    { id: 'financial', title: 'Financial Summary', visible: true, order: 5, size: 'medium' },
    { id: 'system', title: 'System Status', visible: true, order: 6, size: 'medium' },
    { id: 'activity', title: 'Recent Activity', visible: true, order: 7, size: 'medium' },
    { id: 'alerts', title: 'System Alerts', visible: true, order: 8, size: 'small' }
  ])

  // Auto-refresh dashboard data
  useEffect(() => {
    fetchDashboardData()
    
    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchDashboardData(true)
        fetchRealtimeData()
      }, 30000) // Refresh every 30 seconds
      
      return () => clearInterval(interval)
    }
  }, [autoRefresh])

  // Fetch real-time data more frequently
  useEffect(() => {
    fetchRealtimeData()
    
    const realtimeInterval = setInterval(fetchRealtimeData, 5000) // Every 5 seconds
    return () => clearInterval(realtimeInterval)
  }, [])

  const fetchDashboardData = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true)
      } else {
        setRefreshing(true)
      }
      setError(null)
      
      const [dashboardResponse, billingResponse] = await Promise.all([
        dashboardAPI.getStats(),
        billingAPI.getStats()
      ])
      
      if (dashboardResponse.success) {
        setStats(dashboardResponse.data)
      }
      
      if (billingResponse.success) {
        setBillingStats(billingResponse.data)
      }
    } catch (err: any) {
      setError(err.error?.message || 'Failed to fetch dashboard data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  const fetchRealtimeData = useCallback(async () => {
    try {
      // Simulate real-time data
      setRealtimeData({
        activeConnections: Math.floor(Math.random() * 50) + 20,
        currentBandwidth: Math.floor(Math.random() * 500) + 200,
        systemLoad: Math.floor(Math.random() * 30) + 40,
        lastUpdated: new Date().toISOString()
      })
    } catch (err) {
      console.error('Failed to fetch real-time data:', err)
    }
  }, [])

  const handleRefresh = () => {
    fetchDashboardData(true)
  }

  const toggleWidget = (widgetId: string) => {
    setWidgets(prev => 
      prev.map(w => 
        w.id === widgetId ? { ...w, visible: !w.visible } : w
      )
    )
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`
  }

  if (loading && !refreshing) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading dashboard...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
        <div className="flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <p className="text-sm text-red-200">{error}</p>
            <button 
              onClick={() => fetchDashboardData()}
              className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const visibleWidgets = widgets.filter(w => w.visible).sort((a, b) => a.order - b.order)

  return (
    <div className="space-y-6">
      {/* Header with Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="mt-2 text-gray-400">
            Comprehensive overview of your ISP business performance and system health
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Real-time indicator */}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
            <span className="text-sm text-gray-400">
              {autoRefresh ? 'Live' : 'Paused'}
            </span>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-slate-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-lg border ${showFilters ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-600 text-gray-400 hover:text-white'}`}
          >
            <Filter className="w-4 h-4" />
          </button>

          {/* Auto-refresh toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`p-2 rounded-lg border ${autoRefresh ? 'bg-green-600 border-green-500 text-white' : 'border-slate-600 text-gray-400 hover:text-white'}`}
          >
            <Clock className="w-4 h-4" />
          </button>

          {/* Essentials/Advanced toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-3 py-2 rounded-lg border ${showAdvanced ? 'border-slate-600 text-gray-300 hover:text-white' : 'bg-blue-600 border-blue-500 text-white'}`}
            title={showAdvanced ? 'Hide advanced widgets' : 'Show advanced widgets'}
          >
            {showAdvanced ? 'Advanced' : 'Essentials'}
          </button>

          {/* Manual refresh */}
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 rounded-lg border border-slate-600 text-gray-400 hover:text-white hover:border-slate-500 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          {/* Dashboard settings */}
          <button className="p-2 rounded-lg border border-slate-600 text-gray-400 hover:text-white hover:border-slate-500">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Widget Visibility Controls */}
      {showFilters && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-3">Dashboard Widgets</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {widgets.map(widget => (
              <label key={widget.id} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={widget.visible}
                  onChange={() => toggleWidget(widget.id)}
                  className="rounded border-slate-600 bg-slate-700 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-300">{widget.title}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Last updated info */}
      <div className="flex items-center justify-between text-sm text-gray-400">
        <div className="flex items-center space-x-4">
          <span>Last updated: {new Date().toLocaleString()}</span>
          {realtimeData && (
            <span>Real-time: {new Date(realtimeData.lastUpdated).toLocaleTimeString()}</span>
          )}
        </div>
        {refreshing && (
          <div className="flex items-center space-x-2">
            <LoadingSpinner size="small" />
            <span>Updating...</span>
          </div>
        )}
      </div>

      {/* Key Metrics (Essentials) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Customers */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Customers</p>
              <div className="flex items-baseline">
                <p className="text-2xl font-bold text-white">
                  {stats?.totalCustomers || 0}
                </p>
                <p className="ml-2 text-sm text-green-400">
                  +{stats?.activeCustomers || 0} active
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Revenue</p>
              <div className="flex items-baseline">
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(stats?.totalRevenue || 0)}
                </p>
                <p className="ml-2 text-sm text-green-400">
                  <TrendingUp className="w-3 h-3 inline" />
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calendar className="h-8 w-8 text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Monthly Revenue</p>
              <div className="flex items-baseline">
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(stats?.monthlyRevenue || 0)}
                </p>
                <p className="ml-2 text-sm text-purple-400">
                  MRR
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Outstanding Amount */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-8 w-8 text-orange-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Outstanding</p>
              <div className="flex items-baseline">
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(stats?.overdueAmount || 0)}
                </p>
                <p className="ml-2 text-sm text-orange-400">
                  {stats?.outstandingInvoices || 0} invoices
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Billing Performance (Essentials) */}
      {billingStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Total Invoices */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Total Invoices</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-white">
                    {billingStats.totalInvoices}
                  </p>
                  <p className="ml-2 text-sm text-blue-400">
                    {formatPercentage((billingStats.paidInvoices / billingStats.totalInvoices) * 100)} paid
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Success Rate */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CreditCard className="h-8 w-8 text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Payment Rate</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-white">
                    {formatPercentage(billingStats.paymentConversionRate)}
                  </p>
                  <p className="ml-2 text-sm text-green-400">
                    success
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Average Invoice */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BarChart3 className="h-8 w-8 text-yellow-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Avg Invoice</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-white">
                    {formatCurrency(billingStats.averageInvoiceAmount)}
                  </p>
                  <p className="ml-2 text-sm text-yellow-400">
                    per bill
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Overdue Invoices */}
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-8 w-8 text-red-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-400">Overdue</p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-bold text-white">
                    {billingStats.overdueInvoices}
                  </p>
                  <p className="ml-2 text-sm text-red-400">
                    {billingStats.averagePaymentDelay}d avg delay
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Monitoring (Essentials) */}
      {visibleWidgets.find(w => w.id === 'realtime')?.visible && realtimeData && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Real-time System Monitor</h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400">Live</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Active Connections */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <p className="text-2xl font-bold text-white">{realtimeData.activeConnections}</p>
              <p className="text-sm text-gray-400">Active Connections</p>
              <div className="mt-2 w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-blue-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((realtimeData.activeConnections / 100) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Current Bandwidth */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Activity className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-2xl font-bold text-white">{realtimeData.currentBandwidth}</p>
              <p className="text-sm text-gray-400">Mbps Usage</p>
              <div className="mt-2 w-full bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-green-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((realtimeData.currentBandwidth / 1000) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            {/* System Load */}
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Server className="w-6 h-6 text-purple-400" />
              </div>
              <p className="text-2xl font-bold text-white">{realtimeData.systemLoad}%</p>
              <p className="text-sm text-gray-400">System Load</p>
              <div className="mt-2 w-full bg-slate-700 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-500 ${
                    realtimeData.systemLoad > 80 ? 'bg-red-400' : 
                    realtimeData.systemLoad > 60 ? 'bg-yellow-400' : 'bg-green-400'
                  }`}
                  style={{ width: `${realtimeData.systemLoad}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Analytics Row */}
      {showAdvanced && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enhanced Business Performance */}
        {visibleWidgets.find(w => w.id === 'performance')?.visible && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Business Performance Analytics</h3>
              <BarChart3 className="w-5 h-5 text-blue-400" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-blue-400 mr-3" />
                  <span className="text-gray-300">Customer Retention Rate</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">94.2%</span>
                  <div className="flex items-center ml-2">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">+2.1%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <DollarSign className="w-4 h-4 text-green-400 mr-3" />
                  <span className="text-gray-300">Avg Revenue Per User</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">
                    {formatCurrency(stats?.averageRevenuePerUser || 0)}
                  </span>
                  <div className="flex items-center ml-2">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">+8.3%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CreditCard className="w-4 h-4 text-yellow-400 mr-3" />
                  <span className="text-gray-300">Payment Success Rate</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">
                    {formatPercentage(stats?.paymentSuccessRate || 0)}
                  </span>
                  <div className="flex items-center ml-2">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">+1.5%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Wifi className="w-4 h-4 text-purple-400 mr-3" />
                  <span className="text-gray-300">Network Uptime</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">99.8%</span>
                  <div className="flex items-center ml-2">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">+0.2%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Smartphone className="w-4 h-4 text-orange-400 mr-3" />
                  <span className="text-gray-300">M-Pesa Success Rate</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">96.7%</span>
                  <div className="flex items-center ml-2">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">+3.2%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Financial Summary */}
        {visibleWidgets.find(w => w.id === 'financial')?.visible && billingStats && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Financial Performance</h3>
              <DollarSign className="w-5 h-5 text-green-400" />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <BarChart3 className="w-4 h-4 text-blue-400 mr-3" />
                  <span className="text-gray-300">Monthly Recurring Revenue</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">
                    {formatCurrency(billingStats.monthlyRecurringRevenue)}
                  </span>
                  <div className="flex items-center ml-2">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">+12.5%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FileText className="w-4 h-4 text-green-400 mr-3" />
                  <span className="text-gray-300">Invoice Collection Rate</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">
                    {formatPercentage((billingStats.paidInvoices / billingStats.totalInvoices) * 100)}
                  </span>
                  <span className="text-gray-400 ml-2">
                    ({billingStats.paidInvoices}/{billingStats.totalInvoices})
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertTriangle className="w-4 h-4 text-orange-400 mr-3" />
                  <span className="text-gray-300">Outstanding Amount</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">
                    {formatCurrency((billingStats.totalInvoices - billingStats.paidInvoices) * billingStats.averageInvoiceAmount)}
                  </span>
                  <span className="text-orange-400 ml-2">
                    {billingStats.overdueInvoices} overdue
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Activity className="w-4 h-4 text-purple-400 mr-3" />
                  <span className="text-gray-300">Avg Collection Time</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">
                    {billingStats.averagePaymentDelay} days
                  </span>
                  <div className="flex items-center ml-2">
                    <TrendingDown className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">-2.1d</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CreditCard className="w-4 h-4 text-blue-400 mr-3" />
                  <span className="text-gray-300">Avg Invoice Value</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-semibold">
                    {formatCurrency(billingStats.averageInvoiceAmount)}
                  </span>
                  <div className="flex items-center ml-2">
                    <TrendingUp className="w-3 h-3 text-green-400" />
                    <span className="text-green-400 text-xs ml-1">+5.7%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Recent Activity & System Alerts (Advanced) */}
      {showAdvanced && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity Log */}
        {visibleWidgets.find(w => w.id === 'activity')?.visible && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-blue-400" />
                <button className="text-sm text-blue-400 hover:text-blue-300">View All</button>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm text-white">New customer registered: John Doe</p>
                  <p className="text-xs text-gray-400">2 minutes ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm text-white">Payment received: KES 2,500 via M-Pesa</p>
                  <p className="text-xs text-gray-400">5 minutes ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-yellow-400 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm text-white">Service plan updated: Premium Home</p>
                  <p className="text-xs text-gray-400">12 minutes ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-purple-400 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm text-white">Router sync completed: MikroTik-001</p>
                  <p className="text-xs text-gray-400">18 minutes ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-orange-400 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm text-white">Customer suspended: Late payment</p>
                  <p className="text-xs text-gray-400">25 minutes ago</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Alerts */}
        {visibleWidgets.find(w => w.id === 'alerts')?.visible && (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">System Alerts</h3>
              <div className="flex items-center space-x-2">
                <Bell className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-gray-400">3 active</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-yellow-200 font-medium">High Network Usage</p>
                  <p className="text-xs text-yellow-300">Current usage: 85% of capacity</p>
                  <p className="text-xs text-gray-400">Router: MikroTik-001</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-orange-900/20 border border-orange-500/30 rounded-lg">
                <Clock className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-orange-200 font-medium">Overdue Payments</p>
                  <p className="text-xs text-orange-300">5 customers with overdue invoices</p>
                  <p className="text-xs text-gray-400">Total: KES 12,500</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg">
                <Server className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-blue-200 font-medium">System Maintenance</p>
                  <p className="text-xs text-blue-300">Scheduled maintenance tomorrow 2:00 AM</p>
                  <p className="text-xs text-gray-400">Duration: 30 minutes</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* System Status (Advanced) */}
      {showAdvanced && visibleWidgets.find(w => w.id === 'system')?.visible && (
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">System Health Status</h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-sm text-gray-400">All systems operational</span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Server className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-sm text-gray-300">API Services</p>
              <div className="flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                <span className="text-xs text-green-400">Online</span>
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <CreditCard className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-sm text-gray-300">M-Pesa API</p>
              <div className="flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                <span className="text-xs text-green-400">Online</span>
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Wifi className="w-6 h-6 text-yellow-400" />
              </div>
              <p className="text-sm text-gray-300">Router API</p>
              <div className="flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-yellow-400 rounded-full mr-1"></div>
                <span className="text-xs text-yellow-400">Limited</span>
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Shield className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-sm text-gray-300">Database</p>
              <div className="flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                <span className="text-xs text-green-400">Online</span>
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Globe className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-sm text-gray-300">Internet</p>
              <div className="flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                <span className="text-xs text-green-400">Online</span>
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Activity className="w-6 h-6 text-green-400" />
              </div>
              <p className="text-sm text-gray-300">Monitoring</p>
              <div className="flex items-center justify-center mt-1">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-1"></div>
                <span className="text-xs text-green-400">Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions (Advanced) */}
      {showAdvanced && (
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Admin Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => window.location.href = '/customers/new'}
            className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Users className="w-5 h-5 mr-2" />
            Add Customer
          </button>
          
          <button
            onClick={() => window.location.href = '/service-plans'}
            className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <Wifi className="w-5 h-5 mr-2" />
            Service Plans
          </button>
          
          <button
            onClick={() => window.location.href = '/payments'}
            className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            <CreditCard className="w-5 h-5 mr-2" />
            Record Payment
          </button>

          <button
            onClick={() => window.location.href = '/payment-analytics'}
            className="flex items-center justify-center px-4 py-3 bg-orange-600 text-white rounded-md hover:bg-orange-700 transition-colors"
          >
            <BarChart3 className="w-5 h-5 mr-2" />
            View Analytics
          </button>
        </div>
      </div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className="text-center py-4">
        <p className="text-sm text-gray-400">
          Press <kbd className="px-2 py-1 bg-slate-700 rounded text-xs">Ctrl + R</kbd> to refresh • 
          <kbd className="px-2 py-1 bg-slate-700 rounded text-xs mx-1">Ctrl + D</kbd> to toggle auto-refresh • 
          <kbd className="px-2 py-1 bg-slate-700 rounded text-xs">Ctrl + F</kbd> to toggle filters
        </p>
      </div>
    </div>
  )
}

export default Dashboard 