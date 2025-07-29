import React, { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { 
  User, 
  CreditCard, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Smartphone,
  FileText,
  Calendar,
  Wifi,
  Download,
  Activity,
  LogOut
} from 'lucide-react'
import { Payment } from '../types'
import { paymentAPI } from '../services/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import MpesaSTKPush from '../components/payments/MpesaSTKPush'
import { useCustomerAuthStore } from '../store/customerAuthStore'
import CustomerInvoices from '../components/customer/CustomerInvoices'
import CustomerUsageStats from '../components/customer/CustomerUsageStats'
import CustomerProfileUpdate from '../components/customer/CustomerProfileUpdate'

const CustomerPaymentPortal: React.FC = () => {
  const { customer, isAuthenticated, logout } = useCustomerAuthStore()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showMpesaPayment, setShowMpesaPayment] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  
  // Modal states for the three new components
  const [showInvoices, setShowInvoices] = useState(false)
  const [showUsageStats, setShowUsageStats] = useState(false)
  const [showProfileUpdate, setShowProfileUpdate] = useState(false)

  // Redirect if not authenticated
  if (!isAuthenticated || !customer) {
    return <Navigate to="/customer-login" replace />
  }

  // Mock data based on authenticated customer
  const customerData = {
    customer: customer,
    currentService: {
      id: '1',
      servicePlan: {
        id: '2',
        name: 'Premium Home',
        description: 'Great for streaming and gaming',
        downloadSpeed: 25,
        uploadSpeed: 10,
        dataLimit: 500,
        price: 4500,
        billingCycle: 'monthly',
        isActive: true,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
      },
      nextBillingDate: '2024-02-15T00:00:00Z',
      status: 'active'
    },
    // Simulate outstanding balance for some customers (e.g., customers with even ID numbers)
    outstandingInvoice: parseInt(customer.id) % 2 === 0 ? {
      id: '2',
      invoiceNumber: `INV-2024-${customer.customerCode}`,
      amount: 4500,
      dueDate: '2024-02-16T00:00:00Z',
      status: 'pending',
      description: `Premium Home Internet Service - ${new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
    } : null
  }

  useEffect(() => {
    fetchPaymentHistory()
  }, [])

  const fetchPaymentHistory = async () => {
    try {
      setLoading(true)
      const response = await paymentAPI.getAll({
        customerId: customer.id,
        page: 1,
        size: 10
      })
      if (response.success) {
        setPayments(response.data.items)
      }
    } catch (err: any) {
      setError(err.error?.message || 'Failed to fetch payment history')
    } finally {
      setLoading(false)
    }
  }

  const formatAmount = (amount: number, currency: string = 'KES') => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatSpeed = (speed: number) => {
    return `${speed} Mbps`
  }

  const formatDataLimit = (limit?: number) => {
    if (!limit) return 'Unlimited'
    if (limit >= 1000) return `${limit / 1000} TB`
    return `${limit} GB`
  }

  const getDaysUntilDue = (dueDate: string) => {
    const due = new Date(dueDate)
    const now = new Date()
    const diffTime = due.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getServiceStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200'
      case 'suspended': return 'bg-red-100 text-red-800 border-red-200'
      case 'expired': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const handlePayNow = (invoice: any) => {
    setSelectedInvoice(invoice)
    setShowMpesaPayment(true)
  }

  const handlePaymentSuccess = (_paymentId: string) => {
    setShowMpesaPayment(false)
    setSelectedInvoice(null)
    // Refresh payment history
    fetchPaymentHistory()
    // Show success message or update UI
  }

  const handlePaymentError = (error: string) => {
    setError(error)
  }

  const handleLogout = () => {
    logout()
    // Will automatically redirect to login due to authentication check above
  }

  const daysUntilDue = customerData.outstandingInvoice ? getDaysUntilDue(customerData.outstandingInvoice.dueDate) : 0

  return (
    <div className="min-h-screen bg-slate-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-white">My Account</h1>
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 text-gray-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
          <p className="text-gray-400">Manage your internet service and payments</p>
        </div>

        {/* Customer Info Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-semibold text-white">
                {customer.firstName} {customer.lastName}
              </h2>
              <p className="text-gray-400">Customer ID: {customer.customerCode}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-400">Email Address</p>
              <p className="text-white">{customer.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Phone Number</p>
              <p className="text-white">{customer.phone}</p>
            </div>
          </div>
        </div>

        {/* Service Status Card */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Current Service</h3>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getServiceStatusBadge(customerData.currentService.status)}`}>
              {customerData.currentService.status.charAt(0).toUpperCase() + customerData.currentService.status.slice(1)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-4 bg-slate-700 rounded-lg">
              <Wifi className="w-8 h-8 text-blue-400 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Plan</p>
              <p className="text-white font-semibold">{customerData.currentService.servicePlan.name}</p>
            </div>
            
            <div className="text-center p-4 bg-slate-700 rounded-lg">
              <Download className="w-8 h-8 text-green-400 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Speed</p>
              <p className="text-white font-semibold">
                {formatSpeed(customerData.currentService.servicePlan.downloadSpeed)}
              </p>
            </div>
            
            <div className="text-center p-4 bg-slate-700 rounded-lg">
              <Activity className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Data</p>
              <p className="text-white font-semibold">
                {formatDataLimit(customerData.currentService.servicePlan.dataLimit)}
              </p>
            </div>
            
            <div className="text-center p-4 bg-slate-700 rounded-lg">
              <Calendar className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
              <p className="text-gray-400 text-sm">Next Bill</p>
              <p className="text-white font-semibold">
                {new Date(customerData.currentService.nextBillingDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          <p className="text-gray-400 text-sm">
            {customerData.currentService.servicePlan.description}
          </p>
        </div>

        {/* Outstanding Payment Alert */}
        {customerData.outstandingInvoice && (
          <div className={`border rounded-lg p-6 mb-6 ${
            daysUntilDue <= 0 
              ? 'bg-red-900 border-red-700' 
              : daysUntilDue <= 3 
                ? 'bg-yellow-900 border-yellow-700'
                : 'bg-blue-900 border-blue-700'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                {daysUntilDue <= 0 ? (
                  <AlertTriangle className="w-6 h-6 text-red-400 mr-3" />
                ) : (
                  <FileText className="w-6 h-6 text-blue-400 mr-3" />
                )}
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {daysUntilDue <= 0 ? 'Payment Overdue' : 'Payment Due'}
                  </h3>
                  <p className="text-gray-300">
                    Invoice #{customerData.outstandingInvoice.invoiceNumber}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-white">
                  {formatAmount(customerData.outstandingInvoice.amount)}
                </p>
                <p className={`text-sm ${
                  daysUntilDue <= 0 
                    ? 'text-red-300' 
                    : daysUntilDue <= 3 
                      ? 'text-yellow-300'
                      : 'text-blue-300'
                }`}>
                  {daysUntilDue <= 0 
                    ? `${Math.abs(daysUntilDue)} days overdue`
                    : `Due in ${daysUntilDue} days`
                  }
                </p>
              </div>
            </div>

            <div className="bg-slate-700 rounded-lg p-4 mb-4">
              <p className="text-gray-300 text-sm mb-2">Service Description:</p>
              <p className="text-white">{customerData.outstandingInvoice.description}</p>
            </div>

            <button
              onClick={() => handlePayNow(customerData.outstandingInvoice)}
              className="w-full md:w-auto inline-flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 font-semibold"
            >
              <Smartphone className="w-5 h-5 mr-2" />
              Pay with M-Pesa
            </button>
          </div>
        )}

        {/* Payment History */}
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Payments</h3>
          
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="medium" />
              <span className="ml-3 text-gray-400">Loading payment history...</span>
            </div>
          ) : payments.length > 0 ? (
            <div className="space-y-3">
              {payments.slice(0, 5).map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                  <div className="flex items-center">
                    {payment.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-400 mr-3" />
                    ) : payment.status === 'pending' ? (
                      <Clock className="w-5 h-5 text-yellow-400 mr-3" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-400 mr-3" />
                    )}
                    <div>
                      <p className="text-white font-medium">
                        {formatAmount(payment.amount, payment.currency)}
                      </p>
                      <p className="text-gray-400 text-sm">
                        {new Date(payment.createdAt).toLocaleDateString()} • {payment.paymentMethod.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      payment.status === 'completed' 
                        ? 'bg-green-100 text-green-800'
                        : payment.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                    }`}>
                      {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
                    </span>
                    {payment.transactionId && (
                      <p className="text-gray-400 text-xs mt-1 font-mono">
                        {payment.transactionId}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400">No payment history available</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => setShowInvoices(true)}
            className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
          >
            <FileText className="w-5 h-5 mr-2" />
            View All Invoices
          </button>
          
          <button 
            onClick={() => setShowUsageStats(true)}
            className="flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors"
          >
            <Activity className="w-5 h-5 mr-2" />
            Usage Statistics
          </button>
          
          <button 
            onClick={() => setShowProfileUpdate(true)}
            className="flex items-center justify-center px-4 py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
          >
            <User className="w-5 h-5 mr-2" />
            Update Profile
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-6 bg-red-900 border border-red-700 rounded-md p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
              <p className="text-sm text-red-200">{error}</p>
            </div>
          </div>
        )}

        {/* M-Pesa Payment Modal */}
        {showMpesaPayment && selectedInvoice && (
          <MpesaSTKPush
            customer={customer}
            amount={selectedInvoice.amount}
            invoiceId={selectedInvoice.id}
            onSuccess={handlePaymentSuccess}
            onCancel={() => {
              setShowMpesaPayment(false)
              setSelectedInvoice(null)
            }}
            onError={handlePaymentError}
          />
        )}

        {/* Modal Components */}
        {showInvoices && (
          <CustomerInvoices onClose={() => setShowInvoices(false)} />
        )}

        {showUsageStats && (
          <CustomerUsageStats onClose={() => setShowUsageStats(false)} />
        )}

        {showProfileUpdate && (
          <CustomerProfileUpdate onClose={() => setShowProfileUpdate(false)} />
        )}
      </div>
    </div>
  )
}

export default CustomerPaymentPortal 