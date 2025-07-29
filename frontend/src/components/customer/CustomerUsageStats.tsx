import React, { useState, useEffect } from 'react'
import { 
  X, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Upload, 
  Clock, 
  Wifi
} from 'lucide-react'
import { useCustomerAuthStore } from '../../store/customerAuthStore'

interface UsageData {
  date: string
  downloadGB: number
  uploadGB: number
  totalGB: number
  sessionHours: number
  avgSpeed: number
}

interface UsageStats {
  currentMonth: {
    totalDownload: number
    totalUpload: number
    totalData: number
    totalHours: number
    avgSpeed: number
    peakSpeed: number
  }
  lastMonth: {
    totalDownload: number
    totalUpload: number
    totalData: number
    totalHours: number
    avgSpeed: number
    peakSpeed: number
  }
  dailyUsage: UsageData[]
  topUsageDays: { date: string; totalGB: number }[]
}

interface CustomerUsageStatsProps {
  onClose: () => void
}

const CustomerUsageStats: React.FC<CustomerUsageStatsProps> = ({ onClose }) => {
  const { customer } = useCustomerAuthStore()
  const [stats, setStats] = useState<UsageStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<'7days' | '30days' | '3months'>('30days')

  // Mock usage data
  const mockStats: UsageStats = {
    currentMonth: {
      totalDownload: 342.5,
      totalUpload: 58.3,
      totalData: 400.8,
      totalHours: 186.5,
      avgSpeed: 22.4,
      peakSpeed: 25.0
    },
    lastMonth: {
      totalDownload: 298.7,
      totalUpload: 52.1,
      totalData: 350.8,
      totalHours: 164.2,
      avgSpeed: 21.8,
      peakSpeed: 24.5
    },
    dailyUsage: generateMockDailyUsage(),
    topUsageDays: [
      { date: '2024-02-15', totalGB: 18.7 },
      { date: '2024-02-08', totalGB: 16.9 },
      { date: '2024-02-22', totalGB: 15.4 },
      { date: '2024-02-01', totalGB: 14.8 },
      { date: '2024-02-14', totalGB: 13.9 }
    ]
  }

  function generateMockDailyUsage(): UsageData[] {
    const usage: UsageData[] = []
    const today = new Date()
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      
      const downloadGB = Math.random() * 15 + 2 // 2-17 GB
      const uploadGB = Math.random() * 3 + 0.5 // 0.5-3.5 GB
      const sessionHours = Math.random() * 12 + 2 // 2-14 hours
      const avgSpeed = Math.random() * 5 + 20 // 20-25 Mbps
      
      usage.push({
        date: date.toISOString().split('T')[0],
        downloadGB: Number(downloadGB.toFixed(1)),
        uploadGB: Number(uploadGB.toFixed(1)),
        totalGB: Number((downloadGB + uploadGB).toFixed(1)),
        sessionHours: Number(sessionHours.toFixed(1)),
        avgSpeed: Number(avgSpeed.toFixed(1))
      })
    }
    
    return usage
  }

  useEffect(() => {
    // Simulate API call
    const fetchUsageStats = async () => {
      setLoading(true)
      await new Promise(resolve => setTimeout(resolve, 1200))
      setStats(mockStats)
      setLoading(false)
    }

    fetchUsageStats()
  }, [])

  const formatDataSize = (gb: number) => {
    if (gb >= 1000) {
      return `${(gb / 1000).toFixed(1)} TB`
    }
    return `${gb.toFixed(1)} GB`
  }

  const formatHours = (hours: number) => {
    const wholeHours = Math.floor(hours)
    const minutes = Math.floor((hours - wholeHours) * 60)
    return `${wholeHours}h ${minutes}m`
  }

  const getGrowthPercentage = (current: number, previous: number) => {
    if (previous === 0) return 0
    return ((current - previous) / previous * 100)
  }

  const getFilteredUsage = () => {
    if (!stats) return []
    
    let days = 30
    
    switch (selectedPeriod) {
      case '7days': days = 7; break
      case '30days': days = 30; break
      case '3months': days = 90; break
    }
    
    return stats.dailyUsage.slice(-days)
  }

  const filteredUsage = getFilteredUsage()
  const maxUsage = Math.max(...filteredUsage.map(d => d.totalGB))

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <span className="ml-3 text-gray-400">Loading usage statistics...</span>
          </div>
        </div>
      </div>
    )
  }

  if (!stats) return null

  const downloadGrowth = getGrowthPercentage(stats.currentMonth.totalDownload, stats.lastMonth.totalDownload)
  const uploadGrowth = getGrowthPercentage(stats.currentMonth.totalUpload, stats.lastMonth.totalUpload)
  const hoursGrowth = getGrowthPercentage(stats.currentMonth.totalHours, stats.lastMonth.totalHours)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div>
            <h2 className="text-xl font-semibold text-white">Usage Statistics</h2>
            <p className="text-gray-400 text-sm">
              {customer?.firstName} {customer?.lastName} • Premium Home - 25 Mbps
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-md transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Summary Cards */}
        <div className="p-6 border-b border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Data */}
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Data (This Month)</p>
                  <p className="text-white text-xl font-semibold">
                    {formatDataSize(stats.currentMonth.totalData)}
                  </p>
                </div>
                <Activity className="h-8 w-8 text-blue-400" />
              </div>
              <div className="mt-2 flex items-center text-sm">
                <span className="text-gray-400">vs last month</span>
              </div>
            </div>

            {/* Download */}
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Downloads</p>
                  <p className="text-white text-xl font-semibold">
                    {formatDataSize(stats.currentMonth.totalDownload)}
                  </p>
                </div>
                <Download className="h-8 w-8 text-green-400" />
              </div>
              <div className="mt-2 flex items-center text-sm">
                {downloadGrowth > 0 ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                    <span className="text-green-400">+{downloadGrowth.toFixed(1)}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                    <span className="text-red-400">{downloadGrowth.toFixed(1)}%</span>
                  </>
                )}
              </div>
            </div>

            {/* Upload */}
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Uploads</p>
                  <p className="text-white text-xl font-semibold">
                    {formatDataSize(stats.currentMonth.totalUpload)}
                  </p>
                </div>
                <Upload className="h-8 w-8 text-yellow-400" />
              </div>
              <div className="mt-2 flex items-center text-sm">
                {uploadGrowth > 0 ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                    <span className="text-green-400">+{uploadGrowth.toFixed(1)}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                    <span className="text-red-400">{uploadGrowth.toFixed(1)}%</span>
                  </>
                )}
              </div>
            </div>

            {/* Session Time */}
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Online Time</p>
                  <p className="text-white text-xl font-semibold">
                    {formatHours(stats.currentMonth.totalHours)}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-purple-400" />
              </div>
              <div className="mt-2 flex items-center text-sm">
                {hoursGrowth > 0 ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-400 mr-1" />
                    <span className="text-green-400">+{hoursGrowth.toFixed(1)}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-400 mr-1" />
                    <span className="text-red-400">{hoursGrowth.toFixed(1)}%</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Speed Stats */}
        <div className="p-6 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-4">Speed Performance</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Average Speed</p>
                  <p className="text-white text-2xl font-semibold">
                    {stats.currentMonth.avgSpeed} Mbps
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    vs Plan: 25 Mbps ({((stats.currentMonth.avgSpeed / 25) * 100).toFixed(0)}%)
                  </p>
                </div>
                <Wifi className="h-8 w-8 text-blue-400" />
              </div>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Peak Speed</p>
                  <p className="text-white text-2xl font-semibold">
                    {stats.currentMonth.peakSpeed} Mbps
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    Maximum recorded this month
                  </p>
                </div>
                <Wifi className="h-8 w-8 text-green-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Daily Usage Chart */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Daily Usage</h3>
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="3months">Last 3 Months</option>
            </select>
          </div>
          
          {/* Simple Bar Chart */}
          <div className="bg-slate-700 rounded-lg p-4">
            <div className="flex items-end justify-between h-48 gap-1">
              {filteredUsage.map((day, index) => (
                <div key={day.date} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-blue-500 rounded-t-sm transition-all duration-300 hover:bg-blue-400 min-h-[4px]"
                    style={{ 
                      height: `${(day.totalGB / maxUsage) * 160}px` 
                    }}
                    title={`${day.date}: ${day.totalGB} GB`}
                  />
                  {index % 5 === 0 && (
                    <span className="text-xs text-gray-400 mt-1 transform rotate-45 origin-left">
                      {new Date(day.date).toLocaleDateString('en-KE', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </span>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-2">
              <span>0 GB</span>
              <span>{maxUsage.toFixed(1)} GB</span>
            </div>
          </div>
        </div>

        {/* Top Usage Days */}
        <div className="p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Highest Usage Days</h3>
          <div className="space-y-3">
            {stats.topUsageDays.map((day, index) => (
              <div key={day.date} className="flex items-center justify-between bg-slate-700 rounded-lg p-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                    #{index + 1}
                  </div>
                  <div>
                    <p className="text-white font-medium">
                      {new Date(day.date).toLocaleDateString('en-KE', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {new Date(day.date).toLocaleDateString('en-KE', { year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-semibold">{formatDataSize(day.totalGB)}</p>
                  <div className="w-24 bg-slate-600 rounded-full h-2 mt-1">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(day.totalGB / stats.topUsageDays[0].totalGB) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-700 bg-slate-800">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">
              Data updated every hour • Plan limit: 500 GB/month
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerUsageStats 