import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Smartphone, User, AlertCircle, Eye, Wifi } from 'lucide-react'
import { useCustomerAuthStore } from '../store/customerAuthStore'

const CustomerLogin: React.FC = () => {
  const [customerCode, setCustomerCode] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showDemo, setShowDemo] = useState(false)
  
  const { login } = useCustomerAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await login({ customerCode, phone })
      navigate('/customer-portal')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const demoAccounts = [
    { customerCode: 'CUST001', phone: '+254712345678', name: 'John Doe' },
    { customerCode: 'CUST002', phone: '+254798765432', name: 'Jane Smith' },
    { customerCode: 'CUST003', phone: '+254701234567', name: 'Peter Kibe' },
    { customerCode: 'CUST004', phone: '+254733445566', name: 'Mary Wanjiku' },
    { customerCode: 'CUST005', phone: '+254722334455', name: 'David Mutua' },
  ]

  const loginWithDemo = (demoAccount: { customerCode: string; phone: string }) => {
    setCustomerCode(demoAccount.customerCode)
    setPhone(demoAccount.phone)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <Wifi className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Customer Portal
          </h2>
          <p className="text-gray-300">
            Access your account to view services and make payments
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-900 border border-red-700 rounded-md p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                  <p className="text-sm text-red-200">{error}</p>
                </div>
              </div>
            )}

            <div>
              <label htmlFor="customerCode" className="block text-sm font-medium text-gray-300 mb-2">
                Customer Code
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="customerCode"
                  type="text"
                  required
                  value={customerCode}
                  onChange={(e) => setCustomerCode(e.target.value.toUpperCase())}
                  className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-slate-600 bg-slate-700 text-white rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g. CUST001"
                />
              </div>
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Smartphone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-slate-600 bg-slate-700 text-white rounded-md placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+254712345678"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Signing in...
                </div>
              ) : (
                'Sign In to Portal'
              )}
            </button>
          </form>

          {/* Demo Accounts Toggle */}
          <div className="mt-6 border-t border-slate-600 pt-6">
            <button
              type="button"
              onClick={() => setShowDemo(!showDemo)}
              className="w-full flex items-center justify-center text-sm text-gray-400 hover:text-gray-300"
            >
              <Eye className="h-4 w-4 mr-2" />
              {showDemo ? 'Hide' : 'Show'} Demo Accounts
            </button>

            {showDemo && (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-gray-400 mb-3">Click any account to auto-fill login form:</p>
                {demoAccounts.map((account) => (
                  <button
                    key={account.customerCode}
                    type="button"
                    onClick={() => loginWithDemo(account)}
                    className="w-full text-left p-3 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium text-white">{account.name}</p>
                        <p className="text-xs text-gray-400">{account.customerCode}</p>
                      </div>
                      <p className="text-xs text-gray-400">{account.phone}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400">
              Need help?{' '}
              <span className="text-blue-400 hover:text-blue-300 cursor-pointer">
                Contact Support: +254700123456
              </span>
            </p>
          </div>
        </div>

        {/* Admin Link */}
        <div className="text-center">
          <Link
            to="/login"
            className="text-sm text-gray-400 hover:text-gray-300"
          >
            Admin Login →
          </Link>
        </div>
      </div>
    </div>
  )
}

export default CustomerLogin 