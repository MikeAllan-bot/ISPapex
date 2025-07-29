import React, { useEffect, useState } from 'react'
import { Plus, Search, DollarSign, CreditCard, Smartphone, Building, AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react'
import { Payment, PaymentSearchParams, Customer } from '../types'
import { paymentAPI, customerAPI } from '../services/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'
import { DataTable } from '../components/common/DataTable'
import MpesaSTKPush from '../components/payments/MpesaSTKPush'
import { ColumnDef } from '@tanstack/react-table'

const Payments: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useState<PaymentSearchParams>({
    page: 1,
    size: 20,
    status: 'all',
    paymentMethod: 'all'
  })
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [showMpesaPayment, setShowMpesaPayment] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [paymentAmount, setPaymentAmount] = useState<number>(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalPayments, setTotalPayments] = useState(0)

  useEffect(() => {
    fetchPayments()
  }, [searchParams])

  const fetchPayments = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await paymentAPI.getAll(searchParams)
      if (response.success) {
        setPayments(response.data.items)
        setTotalPages(response.data.pagination.pages)
        setTotalPayments(response.data.pagination.total)
      }
    } catch (err: any) {
      setError(err.error?.message || 'Failed to fetch payments')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (search: string) => {
    setSearchParams(prev => ({ ...prev, search, page: 1 }))
  }

  const handleStatusFilter = (status: string) => {
    setSearchParams(prev => ({ ...prev, status: status as PaymentSearchParams['status'], page: 1 }))
  }

  const handleMethodFilter = (paymentMethod: string) => {
    setSearchParams(prev => ({ ...prev, paymentMethod: paymentMethod as PaymentSearchParams['paymentMethod'], page: 1 }))
  }

  const handlePageChange = (page: number) => {
    setSearchParams(prev => ({ ...prev, page }))
  }

  const handleMpesaPayment = (customer: Customer, amount: number) => {
    setSelectedCustomer(customer)
    setPaymentAmount(amount)
    setShowMpesaPayment(true)
  }

  const handleMpesaSuccess = (_paymentId: string) => {
    setShowMpesaPayment(false)
    setSelectedCustomer(null)
    setPaymentAmount(0)
    // Refresh payments list
    fetchPayments()
    // Show success message
    alert('Payment completed successfully!')
  }

  const handleMpesaError = (error: string) => {
    setError(error)
  }

  const formatAmount = (amount: number, currency: string = 'KES') => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-400" />
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-400" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-400" />
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-gray-400" />
      case 'refunded':
        return <AlertCircle className="w-4 h-4 text-blue-400" />
      default:
        return <Clock className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'cancelled':
        return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'refunded':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'mpesa':
        return <Smartphone className="w-4 h-4 text-green-400" />
      case 'cash':
        return <DollarSign className="w-4 h-4 text-blue-400" />
      case 'bank':
        return <Building className="w-4 h-4 text-purple-400" />
      case 'card':
        return <CreditCard className="w-4 h-4 text-yellow-400" />
      default:
        return <DollarSign className="w-4 h-4 text-gray-400" />
    }
  }

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: 'id',
      header: 'Payment ID',
      cell: ({ row }) => (
        <span className="font-mono text-sm text-blue-400">
          #{row.original.id.slice(-6).toUpperCase()}
        </span>
      )
    },
    {
      accessorKey: 'customer',
      header: 'Customer',
      cell: ({ row }) => {
        const payment = row.original
        const customerName = payment.customer 
          ? `${payment.customer.firstName} ${payment.customer.lastName}`
          : 'Unknown Customer'
        return (
          <div>
            <div className="font-medium text-white">{customerName}</div>
            {payment.customer?.phone && (
              <div className="text-sm text-gray-400">{payment.customer.phone}</div>
            )}
          </div>
        )
      }
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => (
        <span className="font-semibold text-white">
          {formatAmount(row.original.amount, row.original.currency)}
        </span>
      )
    },
    {
      accessorKey: 'paymentMethod',
      header: 'Method',
      cell: ({ row }) => (
        <div className="flex items-center">
          {getPaymentMethodIcon(row.original.paymentMethod)}
          <span className="ml-2 text-sm text-gray-300 capitalize">
            {row.original.paymentMethod}
          </span>
        </div>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <div className="flex items-center">
          {getStatusIcon(row.original.status)}
          <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(row.original.status)}`}>
            {row.original.status.charAt(0).toUpperCase() + row.original.status.slice(1)}
          </span>
        </div>
      )
    },
    {
      accessorKey: 'transactionId',
      header: 'Transaction ID',
      cell: ({ row }) => (
        <span className="font-mono text-sm text-gray-400">
          {row.original.transactionId || 'N/A'}
        </span>
      )
    },
    {
      accessorKey: 'createdAt',
      header: 'Date',
      cell: ({ row }) => (
        <div>
          <div className="text-sm text-white">
            {new Date(row.original.createdAt).toLocaleDateString()}
          </div>
          <div className="text-xs text-gray-400">
            {new Date(row.original.createdAt).toLocaleTimeString()}
          </div>
        </div>
      )
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const payment = row.original
        return (
          <div className="flex items-center space-x-2">
            {payment.customer && payment.status === 'pending' && (
              <button
                onClick={() => handleMpesaPayment(payment.customer!, payment.amount)}
                className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-600 text-white rounded hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <Smartphone className="w-3 h-3 mr-1" />
                Pay Now
              </button>
            )}
          </div>
        )
      }
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Payments</h1>
          <p className="mt-2 text-gray-400">Track payments and process M-Pesa transactions</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateForm(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4 mr-2" />
            Record Payment
          </button>
          <button
            onClick={() => window.location.href = '/customer-portal'}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <Smartphone className="w-4 h-4 mr-2" />
            Customer Portal
          </button>
        </div>
      </div>

      {/* Enhanced Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-white">
                {payments.filter(p => p.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Pending</p>
              <p className="text-2xl font-bold text-white">
                {payments.filter(p => p.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-8 w-8 text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Amount</p>
              <p className="text-2xl font-bold text-white">
                {formatAmount(payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0))}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Smartphone className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">M-Pesa</p>
              <p className="text-2xl font-bold text-white">
                {payments.filter(p => p.paymentMethod === 'mpesa').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by customer, transaction ID..."
                value={searchParams.search || ''}
                onChange={(e) => handleSearch(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={searchParams.status}
              onChange={(e) => handleStatusFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {/* Payment Method Filter */}
          <div>
            <select
              value={searchParams.paymentMethod}
              onChange={(e) => handleMethodFilter(e.target.value)}
              className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Methods</option>
              <option value="mpesa">M-Pesa</option>
              <option value="cash">Cash</option>
              <option value="bank">Bank Transfer</option>
              <option value="card">Card</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-900 border border-red-700 rounded-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-200">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-300"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payments Table */}
      <DataTable
        columns={columns}
        data={payments}
        loading={loading}
        error={error}
        searchValue={searchParams.search || ''}
        onSearchChange={handleSearch}
        pagination={{
          pageIndex: (searchParams.page || 1) - 1,
          pageSize: searchParams.size || 20,
          pageCount: totalPages,
          total: totalPayments,
          onPageChange: (page) => handlePageChange(page + 1),
          onPageSizeChange: (size) => setSearchParams(prev => ({ ...prev, size, page: 1 }))
        }}
      />

      {/* Create Payment Form Modal */}
      {showCreateForm && (
        <PaymentForm
          onSuccess={() => {
            setShowCreateForm(false)
            fetchPayments()
          }}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {/* M-Pesa STK Push Modal */}
      {showMpesaPayment && selectedCustomer && (
        <MpesaSTKPush
          customer={selectedCustomer}
          amount={paymentAmount}
          onSuccess={handleMpesaSuccess}
          onCancel={() => {
            setShowMpesaPayment(false)
            setSelectedCustomer(null)
            setPaymentAmount(0)
          }}
          onError={handleMpesaError}
        />
      )}
    </div>
  )
}

// Payment Form Component
interface PaymentFormProps {
  onSuccess: () => void
  onCancel: () => void
}

const PaymentForm: React.FC<PaymentFormProps> = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    paymentMethod: 'mpesa',
    phoneNumber: '',
    transactionId: '',
    notes: ''
  })
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingCustomers, setLoadingCustomers] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      setLoadingCustomers(true)
      const response = await customerAPI.getAll({ page: 1, size: 100 })
      if (response.success) {
        setCustomers(response.data.items)
      }
    } catch (err) {
      console.error('Failed to fetch customers:', err)
    } finally {
      setLoadingCustomers(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      await paymentAPI.create({
        customerId: formData.customerId,
        amount: Number(formData.amount),
        paymentMethod: formData.paymentMethod as any,
        phoneNumber: formData.phoneNumber || undefined,
        transactionId: formData.transactionId || undefined,
        notes: formData.notes || undefined
      })

      onSuccess()
    } catch (err: any) {
      setError(err.error?.message || 'Failed to record payment')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-lg border border-slate-700 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Record Payment</h2>
            <button
              type="button"
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-300"
            >
              <XCircle className="w-6 h-6" />
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="bg-red-900 border border-red-700 rounded-md p-4">
              <p className="text-sm text-red-200">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {/* Customer */}
            <div>
              <label htmlFor="customerId" className="block text-sm font-medium text-gray-300 mb-2">
                Customer *
              </label>
              <select
                id="customerId"
                name="customerId"
                required
                value={formData.customerId}
                onChange={handleChange}
                disabled={loadingCustomers}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a customer</option>
                {customers.map(customer => (
                  <option key={customer.id} value={customer.id}>
                    {customer.firstName} {customer.lastName} ({customer.customerCode})
                  </option>
                ))}
              </select>
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-2">
                Amount (KES) *
              </label>
              <input
                id="amount"
                name="amount"
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.amount}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0.00"
              />
            </div>

            {/* Payment Method */}
            <div>
              <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-300 mb-2">
                Payment Method *
              </label>
              <select
                id="paymentMethod"
                name="paymentMethod"
                required
                value={formData.paymentMethod}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="mpesa">M-Pesa</option>
                <option value="cash">Cash</option>
                <option value="bank">Bank Transfer</option>
                <option value="card">Card</option>
              </select>
            </div>

            {/* Phone Number (for M-Pesa) */}
            {formData.paymentMethod === 'mpesa' && (
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-300 mb-2">
                  Phone Number
                </label>
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="+254712345678"
                />
              </div>
            )}

            {/* Transaction ID */}
            <div>
              <label htmlFor="transactionId" className="block text-sm font-medium text-gray-300 mb-2">
                Transaction ID
              </label>
              <input
                id="transactionId"
                name="transactionId"
                type="text"
                value={formData.transactionId}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="MPX12345678"
              />
            </div>

            {/* Notes */}
            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-300 mb-2">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Additional notes about this payment..."
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-gray-300 bg-slate-600 border border-slate-500 rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={loading || !formData.customerId || !formData.amount}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading && <LoadingSpinner size="small" className="mr-2" />}
              Record Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Payments 