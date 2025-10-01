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
  AlertCircle,
  X,
  CheckCircle,
  ArrowLeft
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
  
  // Modal states
  const [showForecastModal, setShowForecastModal] = useState(false)
  const [showCustomDashboardModal, setShowCustomDashboardModal] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [showCustomDashboardView, setShowCustomDashboardView] = useState(false)
  const [exporting, setExporting] = useState(false)
  
  // Forecast state
  const [forecastPeriod] = useState('3') // months
  const [forecastData, setForecastData] = useState<any>(null)
  
  // Custom dashboard state
  const [selectedMetrics, setSelectedMetrics] = useState({
    revenue: true,
    successRate: true,
    paymentMethods: true,
    topCustomers: true,
    trends: false,
    failures: false
  })
  
  // Layout state
  const [layout, setLayout] = useState<'grid' | 'list' | 'compact'>('grid')
  const [widgetLayouts] = useState({
    revenue: { size: 'large', position: 1 },
    successRate: { size: 'medium', position: 2 },
    paymentMethods: { size: 'large', position: 3 },
    topCustomers: { size: 'medium', position: 4 },
    trends: { size: 'medium', position: 5 },
    failures: { size: 'medium', position: 6 }
  })
  
  // Schedule reports state
  const [scheduleConfig, setScheduleConfig] = useState({
    frequency: 'weekly',
    dayOfWeek: 'monday',
    time: '09:00',
    email: '',
    format: 'pdf'
  })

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

  // Analytics Action Handlers
  const handleExportReport = async () => {
    setExporting(true)
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Create downloadable data
      const exportData = {
        generatedAt: new Date().toISOString(),
        dateRange: `${dateRange} days`,
        ...analyticsData
      }
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `payment-analytics-${dateRange}days-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      alert('Report exported successfully!')
    } catch (error) {
      alert('Failed to export report')
    } finally {
      setExporting(false)
    }
  }

  const handleGenerateForecast = async () => {
    try {
      // Simulate forecast generation
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const forecast = {
        period: forecastPeriod,
        predictedRevenue: analyticsData ? analyticsData.totalRevenue * (1 + analyticsData.monthlyGrowth / 100) : 0,
        confidence: 85,
        factors: [
          'Historical growth trends',
          'Seasonal patterns',
          'Market conditions',
          'Customer behavior'
        ],
        monthlyProjections: Array.from({ length: parseInt(forecastPeriod) }, (_, i) => ({
          month: new Date(Date.now() + (i + 1) * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          projectedRevenue: analyticsData ? analyticsData.totalRevenue * Math.pow(1 + analyticsData.monthlyGrowth / 100, i + 1) : 0,
          confidence: Math.max(60, 85 - (i * 5))
        }))
      }
      
      setForecastData(forecast)
      setShowForecastModal(true)
    } catch (error) {
      alert('Failed to generate forecast')
    }
  }

  const handleSaveCustomDashboard = async () => {
    try {
      // Simulate saving dashboard configuration
      await new Promise(resolve => setTimeout(resolve, 1000))
      setShowCustomDashboardModal(false)
      setShowCustomDashboardView(true)
    } catch (error) {
      alert('Failed to save dashboard configuration')
    }
  }

  const handleScheduleReports = async () => {
    try {
      // Simulate scheduling reports
      await new Promise(resolve => setTimeout(resolve, 1000))
      alert(`Reports scheduled successfully! You will receive ${scheduleConfig.format.toUpperCase()} reports ${scheduleConfig.frequency} at ${scheduleConfig.time} on ${scheduleConfig.dayOfWeek}s.`)
      setShowScheduleModal(false)
    } catch (error) {
      alert('Failed to schedule reports')
    }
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

  // Canvas Chart Components
  const CanvasRevenueChart = () => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null)
    
    React.useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas || !analyticsData) return
      
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      
      const width = canvas.width
      const height = canvas.height
      
      // Clear canvas
      ctx.clearRect(0, 0, width, height)
      
      // Set background
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, width, height)
      
      // Chart data
      const data = analyticsData.dailyRevenue.slice(-14)
      const maxValue = Math.max(...data.map(d => d.amount))
      const minValue = Math.min(...data.map(d => d.amount))
      const padding = 40
      const chartWidth = width - (padding * 2)
      const chartHeight = height - (padding * 2)
      
      // Draw grid lines
      ctx.strokeStyle = '#334155'
      ctx.lineWidth = 1
      for (let i = 0; i <= 5; i++) {
        const y = padding + (chartHeight / 5) * i
        ctx.beginPath()
        ctx.moveTo(padding, y)
        ctx.lineTo(width - padding, y)
        ctx.stroke()
      }
      
      // Draw axes
      ctx.strokeStyle = '#64748b'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(padding, padding)
      ctx.lineTo(padding, height - padding)
      ctx.lineTo(width - padding, height - padding)
      ctx.stroke()
      
      // Draw line chart
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 3
      ctx.beginPath()
      
      data.forEach((point, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index
        const y = height - padding - ((point.amount - minValue) / (maxValue - minValue)) * chartHeight
        
        if (index === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      })
      ctx.stroke()
      
      // Draw data points
      ctx.fillStyle = '#3b82f6'
      data.forEach((point, index) => {
        const x = padding + (chartWidth / (data.length - 1)) * index
        const y = height - padding - ((point.amount - minValue) / (maxValue - minValue)) * chartHeight
        
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, 2 * Math.PI)
        ctx.fill()
        
        // Add glow effect
        ctx.shadowColor = '#3b82f6'
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, 2 * Math.PI)
        ctx.fill()
        ctx.shadowBlur = 0
      })
      
      // Draw labels
      ctx.fillStyle = '#94a3b8'
      ctx.font = '12px Inter'
      ctx.textAlign = 'center'
      
      data.forEach((point, index) => {
        if (index % 2 === 0) {
          const x = padding + (chartWidth / (data.length - 1)) * index
          const date = new Date(point.date)
          ctx.fillText(date.getDate().toString(), x, height - padding + 20)
        }
      })
      
    }, [analyticsData])
    
    return (
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white mb-1">Revenue Trend</h3>
            <p className="text-gray-400">14-day performance analysis</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-blue-400 text-lg font-semibold">+{formatPercentage(analyticsData.monthlyGrowth)}</span>
          </div>
        </div>
        
        <div className="relative">
          <canvas 
            ref={canvasRef} 
            width={600} 
            height={300}
            className="w-full h-64 rounded-lg"
          />
          
          {/* Chart overlay info */}
          <div className="absolute top-4 right-4 bg-slate-800/90 backdrop-blur-sm rounded-lg px-3 py-2">
            <div className="text-white text-sm font-medium">
              Max: {formatCurrency(Math.max(...analyticsData.dailyRevenue.map(d => d.amount)))}
            </div>
            <div className="text-gray-400 text-xs">
              Min: {formatCurrency(Math.min(...analyticsData.dailyRevenue.map(d => d.amount)))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const CanvasPaymentMethodsChart = () => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null)
    
    React.useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas || !analyticsData) return
      
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const radius = 80
      const innerRadius = 50
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Set background
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Pie chart data
      const methods = [
        { name: 'M-Pesa', percentage: analyticsData.paymentsByMethod.mpesa.percentage, color: '#10b981', count: analyticsData.paymentsByMethod.mpesa.count },
        { name: 'Cash', percentage: analyticsData.paymentsByMethod.cash.percentage, color: '#3b82f6', count: analyticsData.paymentsByMethod.cash.count },
        { name: 'Bank', percentage: analyticsData.paymentsByMethod.bank.percentage, color: '#8b5cf6', count: analyticsData.paymentsByMethod.bank.count },
        { name: 'Card', percentage: analyticsData.paymentsByMethod.card.percentage, color: '#f59e0b', count: analyticsData.paymentsByMethod.card.count }
      ]
      
      let currentAngle = -Math.PI / 2 // Start from top
      
      // Draw pie slices
      methods.forEach((method) => {
        const sliceAngle = (method.percentage / 100) * 2 * Math.PI
        
        // Draw outer arc
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle)
        ctx.closePath()
        ctx.fillStyle = method.color
        ctx.fill()
        
        // Add glow effect
        ctx.shadowColor = method.color
        ctx.shadowBlur = 15
        ctx.fill()
        ctx.shadowBlur = 0
        
        // Draw inner arc (donut hole)
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.arc(centerX, centerY, innerRadius, currentAngle, currentAngle + sliceAngle)
        ctx.closePath()
        ctx.fillStyle = '#0f172a'
        ctx.fill()
        
        currentAngle += sliceAngle
      })
      
      // Draw center text
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 24px Inter'
      ctx.textAlign = 'center'
      ctx.fillText('Total', centerX, centerY - 5)
      
      ctx.fillStyle = '#94a3b8'
      ctx.font = '14px Inter'
      ctx.fillText(`${methods.reduce((sum, m) => sum + m.count, 0)}`, centerX, centerY + 15)
      
    }, [analyticsData])
    
    return (
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white mb-1">Payment Methods</h3>
            <p className="text-gray-400">Transaction distribution</p>
          </div>
          <PieChart className="h-8 w-8 text-blue-400" />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <canvas 
              ref={canvasRef} 
              width={200} 
              height={200}
              className="mx-auto"
            />
          </div>
          
          <div className="flex-1 ml-8">
            <div className="space-y-4">
              {Object.entries(analyticsData.paymentsByMethod).map(([method, data]) => (
                <div key={method} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full ${
                      method === 'mpesa' ? 'bg-green-500' :
                      method === 'cash' ? 'bg-blue-500' :
                      method === 'bank' ? 'bg-purple-500' : 'bg-yellow-500'
                    }`} />
                    <div>
                      <div className="text-white font-medium capitalize">{method}</div>
                      <div className="text-gray-400 text-sm">{data.count} transactions</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-semibold">{formatPercentage(data.percentage)}</div>
                    <div className="text-gray-400 text-sm">{formatCurrency(data.amount)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const TopCustomersWidget = () => (
    <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-2xl font-bold text-white mb-1">Top Customers</h3>
          <p className="text-gray-400">Highest paying clients</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
      
      <div className="space-y-3">
        {analyticsData.topCustomers.slice(0, 5).map((customer, index) => (
          <div key={customer.name} className="group flex items-center justify-between p-4 bg-gradient-to-r from-slate-800/50 to-slate-700/30 rounded-xl hover:from-slate-700/70 hover:to-slate-600/50 transition-all duration-300 border border-slate-600/30 hover:border-slate-500/50">
            <div className="flex items-center space-x-4">
              <div className={`relative w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shadow-lg ${
                index === 0 ? 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 text-yellow-900 shadow-yellow-500/25' :
                index === 1 ? 'bg-gradient-to-br from-gray-300 via-gray-400 to-gray-500 text-gray-700 shadow-gray-400/25' :
                index === 2 ? 'bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 text-orange-900 shadow-orange-500/25' :
                'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 text-blue-900 shadow-blue-500/25'
              }`}>
                {index + 1}
                {index < 3 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-current rounded-full"></div>
                  </div>
                )}
              </div>
              <div>
                <div className="text-white font-semibold text-lg">{customer.name}</div>
                <div className="text-gray-400 text-sm">{customer.transactions} transactions</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-white font-bold text-lg">{formatCurrency(customer.amount)}</div>
              <div className="text-gray-400 text-sm">
                {formatPercentage((customer.amount / analyticsData.totalRevenue) * 100)} of total
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const CanvasSuccessRateWidget = () => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null)
    
    React.useEffect(() => {
      const canvas = canvasRef.current
      if (!canvas || !analyticsData) return
      
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      
      const centerX = canvas.width / 2
      const centerY = canvas.height / 2
      const radius = 60
      const lineWidth = 12
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      // Set background
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Draw background circle
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI)
      ctx.strokeStyle = '#334155'
      ctx.lineWidth = lineWidth
      ctx.stroke()
      
      // Draw progress circle
      const progress = analyticsData.successRate / 100
      const endAngle = -Math.PI / 2 + (2 * Math.PI * progress)
      
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, -Math.PI / 2, endAngle)
      ctx.strokeStyle = analyticsData.successRate >= 95 ? '#10b981' : analyticsData.successRate >= 90 ? '#f59e0b' : '#ef4444'
      ctx.lineWidth = lineWidth
      ctx.lineCap = 'round'
      ctx.stroke()
      
      // Add glow effect
      ctx.shadowColor = ctx.strokeStyle
      ctx.shadowBlur = 20
      ctx.stroke()
      ctx.shadowBlur = 0
      
      // Draw center text
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 28px Inter'
      ctx.textAlign = 'center'
      ctx.fillText(formatPercentage(analyticsData.successRate), centerX, centerY + 5)
      
      ctx.fillStyle = '#94a3b8'
      ctx.font = '12px Inter'
      ctx.fillText('Success Rate', centerX, centerY + 25)
      
    }, [analyticsData])
    
    return (
      <div className="bg-slate-900 rounded-2xl p-6 border border-slate-700 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white mb-1">Success Rate</h3>
            <p className="text-gray-400">Payment completion rate</p>
          </div>
          <div className={`px-4 py-2 rounded-full text-sm font-semibold ${
            analyticsData.successRate >= 95 ? 'bg-green-900/50 text-green-300 border border-green-700' :
            analyticsData.successRate >= 90 ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-700' :
            'bg-red-900/50 text-red-300 border border-red-700'
          }`}>
            {analyticsData.successRate >= 95 ? 'Excellent' : analyticsData.successRate >= 90 ? 'Good' : 'Needs Attention'}
          </div>
        </div>
        
        <div className="flex items-center justify-center mb-4">
          <canvas 
            ref={canvasRef} 
            width={160} 
            height={160}
            className="rounded-full"
          />
        </div>
        
        <div className="text-center">
          <div className={`text-sm font-medium ${
            analyticsData.successRate >= 95 ? 'text-green-300' :
            analyticsData.successRate >= 90 ? 'text-yellow-300' : 'text-red-300'
          }`}>
            {analyticsData.successRate >= 95 ? 'Outstanding performance!' : 
             analyticsData.successRate >= 90 ? 'Good payment processing' : 
             'Consider reviewing payment methods'}
          </div>
        </div>
      </div>
    )
  }

  const TrendsWidget = () => (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-white">Monthly Trends</h3>
          <p className="text-gray-400 text-sm">Revenue over time</p>
        </div>
        <TrendingUp className="h-6 w-6 text-green-400" />
      </div>
      
      <div className="space-y-4">
        {analyticsData.monthlyTrends.map((month, index) => (
          <div key={month.month} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
            <div>
              <div className="text-white font-medium">{month.month}</div>
              <div className="text-gray-400 text-sm">{month.transactions} transactions</div>
            </div>
            <div className="text-right">
              <div className="text-white font-semibold">{formatCurrency(month.revenue)}</div>
              {index > 0 && (
                <div className={`flex items-center text-xs ${
                  month.revenue > analyticsData.monthlyTrends[index - 1].revenue ? 'text-green-400' : 'text-red-400'
                }`}>
                  {month.revenue > analyticsData.monthlyTrends[index - 1].revenue ? (
                    <TrendingUp className="h-3 w-3 mr-1" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1" />
                  )}
                  {formatPercentage(Math.abs((month.revenue - analyticsData.monthlyTrends[index - 1].revenue) / analyticsData.monthlyTrends[index - 1].revenue * 100))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const FailuresWidget = () => (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 border border-slate-700 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-white">Failure Analysis</h3>
          <p className="text-gray-400 text-sm">Payment failure reasons</p>
        </div>
        <AlertCircle className="h-6 w-6 text-red-400" />
      </div>
      
      <div className="space-y-3">
        {analyticsData.failureReasons.map((reason) => (
          <div key={reason.reason} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-red-400 rounded-full"></div>
              <span className="text-gray-300 text-sm">{reason.reason}</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-16 bg-slate-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-red-500 to-red-400 h-2 rounded-full"
                  style={{ width: `${reason.percentage}%` }}
                />
              </div>
              <span className="text-white text-sm font-medium w-12 text-right">{reason.count}</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t border-slate-700">
        <div className="flex justify-between items-center">
          <span className="text-gray-400 text-sm">Total Failures</span>
          <span className="text-red-400 font-semibold">{analyticsData.failureReasons.reduce((sum, r) => sum + r.count, 0)}</span>
        </div>
      </div>
    </div>
  )

  // Canvas Forecast Chart (uses forecastData)
  const CanvasForecastChart = () => {
    const canvasRef = React.useRef<HTMLCanvasElement>(null)

    React.useEffect(() => {
      if (!forecastData) return
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const width = canvas.width
      const height = canvas.height
      const padding = 48
      const chartWidth = width - padding * 2
      const chartHeight = height - padding * 2

      // Clear and bg
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, width, height)

      const points = forecastData.monthlyProjections as Array<{ month: string; projectedRevenue: number; confidence: number }>
      const values = points.map(p => p.projectedRevenue)
      const maxValue = Math.max(...values) * 1.1
      const minValue = Math.min(...values) * 0.95

      const getX = (i: number) => padding + (chartWidth / Math.max(1, points.length - 1)) * i
      const getY = (val: number) => padding + (1 - (val - minValue) / (maxValue - minValue)) * chartHeight

      // Grid
      ctx.strokeStyle = '#334155'
      ctx.lineWidth = 1
      for (let i = 0; i <= 4; i++) {
        const y = padding + (chartHeight / 4) * i
        ctx.beginPath()
        ctx.moveTo(padding, y)
        ctx.lineTo(width - padding, y)
        ctx.stroke()
      }

      // Confidence band (±(100-confidence)% of value as a simple visual band)
      const bandColor = 'rgba(59, 130, 246, 0.18)'
      ctx.fillStyle = bandColor
      ctx.beginPath()
      points.forEach((p, i) => {
        const x = getX(i)
        const variance = (1 - Math.min(0.95, Math.max(0.6, p.confidence / 100))) * 0.15
        const yTop = getY(p.projectedRevenue * (1 + variance))
        if (i === 0) ctx.moveTo(x, yTop)
        else ctx.lineTo(x, yTop)
      })
      for (let i = points.length - 1; i >= 0; i--) {
        const p = points[i]
        const x = getX(i)
        const variance = (1 - Math.min(0.95, Math.max(0.6, p.confidence / 100))) * 0.15
        const yBottom = getY(p.projectedRevenue * (1 - variance))
        ctx.lineTo(x, yBottom)
      }
      ctx.closePath()
      ctx.fill()

      // Line
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 3
      ctx.beginPath()
      points.forEach((p, i) => {
        const x = getX(i)
        const y = getY(p.projectedRevenue)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      })
      ctx.stroke()

      // Points with glow
      ctx.fillStyle = '#3b82f6'
      points.forEach((p, i) => {
        const x = getX(i)
        const y = getY(p.projectedRevenue)
        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowColor = '#3b82f6'
        ctx.shadowBlur = 12
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      })

      // Axes
      ctx.strokeStyle = '#64748b'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(padding, padding)
      ctx.lineTo(padding, height - padding)
      ctx.lineTo(width - padding, height - padding)
      ctx.stroke()

      // Labels
      ctx.fillStyle = '#94a3b8'
      ctx.font = '12px Inter'
      ctx.textAlign = 'center'
      points.forEach((p, i) => {
        const x = getX(i)
        const label = p.month.split(' ')[0]
        ctx.fillText(label, x, height - padding + 18)
      })
      ctx.textAlign = 'right'
      for (let i = 0; i <= 4; i++) {
        const val = minValue + ((maxValue - minValue) / 4) * i
        const y = padding + (chartHeight / 4) * (4 - i)
        ctx.fillText(new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(val), padding - 10, y + 4)
      }

    }, [forecastData])

    return (
      <div className="relative">
        <canvas ref={canvasRef} width={800} height={360} className="w-full h-72 rounded-lg" />
        <div className="absolute top-3 right-3 bg-slate-800/90 px-3 py-2 rounded text-sm text-gray-300">
          Confidence band shown
        </div>
      </div>
    )
  }

  const CustomDashboardView = () => {
    const getLayoutClass = () => {
      switch (layout) {
        case 'grid':
          return 'grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6'
        case 'list':
          return 'grid grid-cols-1 gap-6'
        case 'compact':
          return 'grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4'
        default:
          return 'grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6'
      }
    }

    const getWidgetSize = (widgetName: string) => {
      const widgetLayout = widgetLayouts[widgetName as keyof typeof widgetLayouts]
      if (!widgetLayout) return 'medium'
      
      switch (layout) {
        case 'list':
          return 'full'
        case 'compact':
          return 'small'
        default:
          return widgetLayout.size
      }
    }

    const getWidgetSpan = (size: string) => {
      switch (size) {
        case 'large':
          return 'lg:col-span-2'
        case 'full':
          return 'col-span-full'
        case 'small':
          return 'lg:col-span-1'
        default:
          return 'lg:col-span-1'
      }
    }

    return (
      <div className="min-h-screen bg-slate-900">
        {/* Header */}
        <div className="bg-slate-800 border-b border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowCustomDashboardView(false)}
                className="flex items-center text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-slate-700"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Analytics
              </button>
              <div className="h-6 w-px bg-slate-600"></div>
              <div>
                <h1 className="text-2xl font-bold text-white">Custom Dashboard</h1>
                <p className="text-gray-400 text-sm">Your personalized analytics view</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {/* Layout Controls */}
              <div className="flex items-center bg-slate-700 rounded-lg p-1">
                <button
                  onClick={() => setLayout('grid')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    layout === 'grid' ? 'bg-slate-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Grid
                </button>
                <button
                  onClick={() => setLayout('list')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    layout === 'list' ? 'bg-slate-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  List
                </button>
                <button
                  onClick={() => setLayout('compact')}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    layout === 'compact' ? 'bg-slate-600 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Compact
                </button>
              </div>
              
              <button className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
                <Download className="h-4 w-4 mr-2" />
                Export Dashboard
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-6">
          <div className={getLayoutClass()}>
            {/* Revenue Chart - Always shown */}
            <div className={getWidgetSpan(getWidgetSize('revenue'))}>
              <CanvasRevenueChart />
            </div>
            
            {/* Success Rate Widget */}
            <div className={getWidgetSpan(getWidgetSize('successRate'))}>
              <CanvasSuccessRateWidget />
            </div>
            
            {/* Payment Methods Chart - if selected */}
            {selectedMetrics.paymentMethods && (
              <div className={getWidgetSpan(getWidgetSize('paymentMethods'))}>
                <CanvasPaymentMethodsChart />
              </div>
            )}
            
            {/* Top Customers - if selected */}
            {selectedMetrics.topCustomers && (
              <div className={getWidgetSpan(getWidgetSize('topCustomers'))}>
                <TopCustomersWidget />
              </div>
            )}
            
            {/* Trends - if selected */}
            {selectedMetrics.trends && (
              <div className={getWidgetSpan(getWidgetSize('trends'))}>
                <TrendsWidget />
              </div>
            )}
            
            {/* Failures - if selected */}
            {selectedMetrics.failures && (
              <div className={getWidgetSpan(getWidgetSize('failures'))}>
                <FailuresWidget />
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Show custom dashboard view if active
  if (showCustomDashboardView) {
    return <CustomDashboardView />
  }

  // Modal Components
  const ForecastModal = () => (
    showForecastModal && forecastData && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-3xl mx-4 max-h-[85vh] overflow-y-auto border border-slate-700 shadow-2xl">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Revenue Forecast</h2>
              <p className="text-gray-400 text-sm">Projected revenue for the next {forecastData.period} month(s)</p>
            </div>
            <button
              onClick={() => setShowForecastModal(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <p className="text-gray-400 text-sm">Predicted Revenue (next)</p>
              <p className="text-white text-2xl font-bold">{formatCurrency(forecastData.predictedRevenue)}</p>
            </div>
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <p className="text-gray-400 text-sm">Confidence Level</p>
              <p className="text-green-400 text-2xl font-bold">{forecastData.confidence}%</p>
            </div>
            <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
              <p className="text-gray-400 text-sm">Periods</p>
              <p className="text-white text-2xl font-bold">{forecastData.monthlyProjections.length}</p>
            </div>
          </div>

          {/* Canvas chart */}
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">Projection Chart</h3>
              <span className="text-xs text-gray-400">Shaded area shows confidence band</span>
            </div>
            <CanvasForecastChart />
          </div>

          {/* Monthly details */}
          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-3">Monthly Projections</h3>
            <div className="space-y-2">
              {forecastData.monthlyProjections.map((projection: any, index: number) => (
                <div key={index} className="grid grid-cols-3 items-center p-3 bg-slate-700/60 rounded-lg">
                  <div className="text-white font-medium">{projection.month}</div>
                  <div className="text-gray-300 text-sm">Confidence: {projection.confidence}%</div>
                  <div className="text-right text-green-400 font-semibold">{formatCurrency(projection.projectedRevenue)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 mt-6">
            <h3 className="text-lg font-semibold text-white mb-2">Forecast Factors</h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {forecastData.factors.map((factor: string, index: number) => (
                <li key={index} className="flex items-center text-gray-300">
                  <CheckCircle className="h-4 w-4 text-green-400 mr-2" />
                  {factor}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-end mt-6">
            <button
              onClick={() => setShowForecastModal(false)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )
  )

  const CustomDashboardModal = () => (
    showCustomDashboardModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md mx-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Custom Dashboard</h2>
            <button
              onClick={() => setShowCustomDashboardModal(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="space-y-4">
            <p className="text-gray-300 text-sm">Select the metrics you want to display on your custom dashboard:</p>
            
            {Object.entries(selectedMetrics).map(([key, value]) => (
              <label key={key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => setSelectedMetrics({
                    ...selectedMetrics,
                    [key]: e.target.checked
                  })}
                  className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-gray-300 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
              </label>
            ))}
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setShowCustomDashboardModal(false)}
              className="px-4 py-2 text-gray-300 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveCustomDashboard}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors"
            >
              Save Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  )

  const ScheduleReportsModal = () => (
    showScheduleModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md mx-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Schedule Reports</h2>
            <button
              onClick={() => setShowScheduleModal(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Frequency
              </label>
              <select
                value={scheduleConfig.frequency}
                onChange={(e) => setScheduleConfig({...scheduleConfig, frequency: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            
            {scheduleConfig.frequency === 'weekly' && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Day of Week
                </label>
                <select
                  value={scheduleConfig.dayOfWeek}
                  onChange={(e) => setScheduleConfig({...scheduleConfig, dayOfWeek: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="monday">Monday</option>
                  <option value="tuesday">Tuesday</option>
                  <option value="wednesday">Wednesday</option>
                  <option value="thursday">Thursday</option>
                  <option value="friday">Friday</option>
                </select>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Time
              </label>
              <input
                type="time"
                value={scheduleConfig.time}
                onChange={(e) => setScheduleConfig({...scheduleConfig, time: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={scheduleConfig.email}
                onChange={(e) => setScheduleConfig({...scheduleConfig, email: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="admin@isp.com"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Report Format
              </label>
              <select
                value={scheduleConfig.format}
                onChange={(e) => setScheduleConfig({...scheduleConfig, format: e.target.value})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pdf">PDF</option>
                <option value="excel">Excel</option>
                <option value="csv">CSV</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setShowScheduleModal(false)}
              className="px-4 py-2 text-gray-300 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleScheduleReports}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-md transition-colors"
            >
              Schedule Reports
            </button>
          </div>
        </div>
      </div>
    )
  )

  return (
    <div className="space-y-6">
      {/* Modals */}
      <ForecastModal />
      <CustomDashboardModal />
      <ScheduleReportsModal />
      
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
            <button 
              onClick={handleExportReport}
              disabled={exporting}
              className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className={`w-4 h-4 mr-2 ${exporting ? 'animate-pulse' : ''}`} />
              {exporting ? 'Exporting...' : 'Export Full Report'}
            </button>
            
            <button 
              onClick={handleGenerateForecast}
              className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Revenue Forecast
            </button>
            
            <button 
              onClick={() => setShowCustomDashboardModal(true)}
              className="w-full flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <PieChart className="w-4 h-4 mr-2" />
              Custom Dashboard
            </button>
            
            <button 
              onClick={() => setShowScheduleModal(true)}
              className="w-full flex items-center justify-center px-4 py-3 bg-orange-600 text-white rounded-md hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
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