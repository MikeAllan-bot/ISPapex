import React, { useEffect, useState } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  CreditCard, 
  Smartphone,
  Building,
  Calendar,
  BarChart3,
  PieChart,
  Activity,
  Download,
  RefreshCw,
  AlertCircle
} from 'lucide-react'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

interface PaymentAnalyticsData {
  totalRevenue: number
  monthlyGrowth: number
  paymentsByMethod: {
    mpesa: { count: number; amount: number; percentage: number }
    cash: { count: number; amount: number; percentage: number }
    bank: { count: number; amount: number; percentage: number }
    card: { count: number; amount: number; percentage: number }
  }
  dailyRevenue: Array<{ date: string; amount: number; count: number }>
  successRate: number
  averageTransactionValue: number
  topCustomers: Array<{ name: string; amount: number; transactions: number }>
  failureReasons: Array<{ reason: string; count: number; percentage: number }>
  monthlyTrends: Array<{ month: string; revenue: number; transactions: number }>
}

const PaymentAnalytics: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<PaymentAnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState('30') // days
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchAnalyticsData()
  }, [dateRange])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Simulate analytics data (in real app, this would come from API)
      const mockData: PaymentAnalyticsData = {
        totalRevenue: 156750,
        monthlyGrowth: 12.5,
        paymentsByMethod: {
          mpesa: { count: 142, amount: 95400, percentage: 78.5 },
          cash: { count: 23, amount: 18300, percentage: 15.0 },
          bank: { count: 8, amount: 12400, percentage: 5.2 },
          card: { count: 3, amount: 1650, percentage: 1.3 }
        },
        dailyRevenue: Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          amount: Math.random() * 8000 + 2000,
          count: Math.floor(Math.random() * 20) + 5
        })),
        successRate: 94.2,
        averageTransactionValue: 3847,
        topCustomers: [
          { name: 'ABC Tech Solutions', amount: 25500, transactions: 3 },
          { name: 'Home Office Ltd', amount: 18900, transactions: 5 },
          { name: 'Creative Studio', amount: 13600, transactions: 4 },
          { name: 'Local Restaurant', amount: 9000, transactions: 2 },
          { name: 'Small Clinic', amount: 7200, transactions: 3 }
        ],
        failureReasons: [
          { reason: 'Insufficient Funds', count: 8, percentage: 42.1 },
          { reason: 'Incorrect PIN', count: 5, percentage: 26.3 },
          { reason: 'User Cancelled', count: 4, percentage: 21.1 },
          { reason: 'Network Timeout', count: 2, percentage: 10.5 }
        ],
        monthlyTrends: [
          { month: 'Oct 2023', revenue: 142300, transactions: 165 },
          { month: 'Nov 2023', revenue: 148900, transactions: 172 },
          { month: 'Dec 2023', revenue: 139200, transactions: 156 },
          { month: 'Jan 2024', revenue: 156750, transactions: 176 }
        ]
      }

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      setAnalyticsData(mockData)
    } catch (err: any) {
      setError(err.error?.message || 'Failed to fetch analytics data')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchAnalyticsData()
    setRefreshing(false)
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

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'mpesa': return <Smartphone className="w-5 h-5" />
      case 'cash': return <DollarSign className="w-5 h-5" />
      case 'bank': return <Building className="w-5 h-5" />
      case 'card': return <CreditCard className="w-5 h-5" />
      default: return <DollarSign className="w-5 h-5" />
    }
  }

  const getPaymentMethodColor = (method: string) => {
    switch (method) {
      case 'mpesa': return 'text-green-400 bg-green-400'
      case 'cash': return 'text-blue-400 bg-blue-400'
      case 'bank': return 'text-purple-400 bg-purple-400'
      case 'card': return 'text-yellow-400 bg-yellow-400'
      default: return 'text-gray-400 bg-gray-400'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading payment analytics...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-900 border border-red-700 rounded-md p-4">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-400" />
          <div className="ml-3">
            <p className="text-sm text-red-200">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!analyticsData) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Payment Analytics</h1>
          <p className="mt-2 text-gray-400">
            Comprehensive payment performance insights and trends
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 3 months</option>
            <option value="365">Last year</option>
          </select>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Revenue */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-4 min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-400">Total Revenue</p>
              <div className="flex items-baseline flex-wrap">
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(analyticsData.totalRevenue)}
                </p>
                <div className="ml-2 flex items-center flex-shrink-0">
                  <TrendingUp className="w-3 h-3 text-green-400" />
                  <span className="text-green-400 text-sm ml-1">
                    {formatPercentage(analyticsData.monthlyGrowth)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Success Rate */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-blue-400" />
            </div>
            <div className="ml-4 min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-400">Success Rate</p>
              <div className="flex items-baseline flex-wrap">
                <p className="text-2xl font-bold text-white">
                  {formatPercentage(analyticsData.successRate)}
                </p>
                <span className="ml-2 text-blue-400 text-sm flex-shrink-0">excellent</span>
              </div>
            </div>
          </div>
        </div>

        {/* Average Transaction */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Activity className="h-8 w-8 text-purple-400" />
            </div>
            <div className="ml-4 min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-400">Avg Transaction</p>
              <div className="flex items-baseline flex-wrap">
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(analyticsData.averageTransactionValue)}
                </p>
                <span className="ml-2 text-purple-400 text-sm flex-shrink-0">per txn</span>
              </div>
            </div>
          </div>
        </div>

        {/* M-Pesa Share */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Smartphone className="h-8 w-8 text-orange-400" />
            </div>
            <div className="ml-4 min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-400">M-Pesa Share</p>
              <div className="flex items-baseline flex-wrap">
                <p className="text-2xl font-bold text-white">
                  {formatPercentage(analyticsData.paymentsByMethod.mpesa.percentage)}
                </p>
                <span className="ml-2 text-orange-400 text-sm flex-shrink-0">dominant</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Chart */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Payment Methods</h3>
          <div className="space-y-4">
            {Object.entries(analyticsData.paymentsByMethod).map(([method, data]) => (
              <div key={method} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg ${getPaymentMethodColor(method).replace('text-', 'bg-').replace('bg-', 'bg-').replace('-400', '-900')}`}>
                    <div className={getPaymentMethodColor(method).split(' ')[0]}>
                      {getPaymentMethodIcon(method)}
                    </div>
                  </div>
                  <div className="ml-3">
                    <p className="text-white font-medium capitalize">{method}</p>
                    <p className="text-gray-400 text-sm">{data.count} transactions</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-semibold">{formatCurrency(data.amount)}</p>
                  <p className="text-gray-400 text-sm">{formatPercentage(data.percentage)}</p>
                </div>
                <div className="ml-4 w-20">
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getPaymentMethodColor(method).split(' ')[1]}`}
                      style={{ width: `${data.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Customers */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Top Paying Customers</h3>
          <div className="space-y-3">
            {analyticsData.topCustomers.map((customer, index) => (
              <div key={customer.name} className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold text-sm">{index + 1}</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-white font-medium">{customer.name}</p>
                    <p className="text-gray-400 text-sm">{customer.transactions} transactions</p>
                  </div>
                </div>
                <p className="text-white font-semibold">{formatCurrency(customer.amount)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Revenue Trends */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Revenue Trends</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {analyticsData.monthlyTrends.map((month, index) => (
            <div key={month.month} className="text-center p-4 bg-slate-700 rounded-lg">
              <p className="text-gray-400 text-sm">{month.month}</p>
              <p className="text-white font-bold text-lg">{formatCurrency(month.revenue)}</p>
              <p className="text-gray-400 text-xs">{month.transactions} transactions</p>
              {index > 0 && (
                <div className="flex items-center justify-center mt-2">
                  {month.revenue > analyticsData.monthlyTrends[index - 1].revenue ? (
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  )}
                  <span className={`text-xs ml-1 ${
                    month.revenue > analyticsData.monthlyTrends[index - 1].revenue 
                      ? 'text-green-400' 
                      : 'text-red-400'
                  }`}>
                    {formatPercentage(Math.abs((month.revenue - analyticsData.monthlyTrends[index - 1].revenue) / analyticsData.monthlyTrends[index - 1].revenue * 100))}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Failure Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Failures */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Payment Failures Analysis</h3>
          <div className="space-y-3">
            {analyticsData.failureReasons.map((reason) => (
              <div key={reason.reason} className="flex items-center justify-between">
                <div className="flex items-center">
                  <AlertCircle className="w-4 h-4 text-red-400 mr-3" />
                  <span className="text-gray-300">{reason.reason}</span>
                </div>
                <div className="flex items-center">
                  <span className="text-white mr-2">{reason.count}</span>
                  <span className="text-gray-400 text-sm">({formatPercentage(reason.percentage)})</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-700">
            <p className="text-gray-400 text-sm">
              Total failure rate: {formatPercentage(100 - analyticsData.successRate)}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Analytics Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <Download className="w-4 h-4 mr-2" />
              Export Full Report
            </button>
            
            <button className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500">
              <BarChart3 className="w-4 h-4 mr-2" />
              Revenue Forecast
            </button>
            
            <button className="w-full flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500">
              <PieChart className="w-4 h-4 mr-2" />
              Custom Dashboard
            </button>
            
            <button className="w-full flex items-center justify-center px-4 py-3 bg-orange-600 text-white rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500">
              <Calendar className="w-4 h-4 mr-2" />
              Schedule Reports
            </button>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Performance Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <h4 className="text-white font-semibold mb-2">Revenue Growth</h4>
            <p className="text-gray-400 text-sm">
              Monthly revenue has grown by {formatPercentage(analyticsData.monthlyGrowth)} compared to last period
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Smartphone className="w-6 h-6 text-green-600" />
            </div>
            <h4 className="text-white font-semibold mb-2">M-Pesa Adoption</h4>
            <p className="text-gray-400 text-sm">
              {formatPercentage(analyticsData.paymentsByMethod.mpesa.percentage)} of customers prefer M-Pesa payments
            </p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
            <h4 className="text-white font-semibold mb-2">Success Rate</h4>
            <p className="text-gray-400 text-sm">
              {formatPercentage(analyticsData.successRate)} payment success rate indicates excellent system reliability
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentAnalytics 