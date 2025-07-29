import React, { useState, useEffect } from 'react'
import { 
  X, 
  FileText, 
  Download, 
  Search, 
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import { useCustomerAuthStore } from '../../store/customerAuthStore'

interface Invoice {
  id: string
  invoiceNumber: string
  amount: number
  currency: string
  dueDate: string
  createdAt: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  description: string
  servicePeriod: string
  paymentId?: string
  paidAt?: string
}

interface CustomerInvoicesProps {
  onClose: () => void
}

const CustomerInvoices: React.FC<CustomerInvoicesProps> = ({ onClose }) => {
  const { customer } = useCustomerAuthStore()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('all')

  // Mock invoice data
  const mockInvoices: Invoice[] = [
    {
      id: '1',
      invoiceNumber: 'INV-2024-001',
      amount: 4500,
      currency: 'KES',
      dueDate: '2024-01-31T23:59:59Z',
      createdAt: '2024-01-01T08:00:00Z',
      status: 'paid',
      description: 'Premium Home Internet Service - January 2024',
      servicePeriod: 'January 2024',
      paymentId: 'PAY-001',
      paidAt: '2024-01-28T14:30:00Z'
    },
    {
      id: '2',
      invoiceNumber: 'INV-2024-002',
      amount: 4500,
      currency: 'KES',
      dueDate: '2024-02-16T23:59:59Z',
      createdAt: '2024-02-01T08:00:00Z',
      status: 'overdue',
      description: 'Premium Home Internet Service - February 2024',
      servicePeriod: 'February 2024'
    },
    {
      id: '3',
      invoiceNumber: 'INV-2024-003',
      amount: 4500,
      currency: 'KES',
      dueDate: '2024-03-15T23:59:59Z',
      createdAt: '2024-03-01T08:00:00Z',
      status: 'pending',
      description: 'Premium Home Internet Service - March 2024',
      servicePeriod: 'March 2024'
    },
    {
      id: '4',
      invoiceNumber: 'INV-2023-012',
      amount: 4500,
      currency: 'KES',
      dueDate: '2023-12-31T23:59:59Z',
      createdAt: '2023-12-01T08:00:00Z',
      status: 'paid',
      description: 'Premium Home Internet Service - December 2023',
      servicePeriod: 'December 2023',
      paymentId: 'PAY-002',
      paidAt: '2023-12-29T16:45:00Z'
    },
    {
      id: '5',
      invoiceNumber: 'INV-2023-011',
      amount: 4500,
      currency: 'KES',
      dueDate: '2023-11-30T23:59:59Z',
      createdAt: '2023-11-01T08:00:00Z',
      status: 'paid',
      description: 'Premium Home Internet Service - November 2023',
      servicePeriod: 'November 2023',
      paymentId: 'PAY-003',
      paidAt: '2023-11-28T10:20:00Z'
    }
  ]

  useEffect(() => {
    // Simulate API call
    const fetchInvoices = async () => {
      setLoading(true)
      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      setInvoices(mockInvoices)
      setLoading(false)
    }

    fetchInvoices()
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-green-400" />
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-400" />
      case 'overdue':
        return <AlertCircle className="h-5 w-5 text-red-400" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
    switch (status) {
      case 'paid':
        return `${baseClasses} bg-green-100 text-green-800`
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`
      case 'overdue':
        return `${baseClasses} bg-red-100 text-red-800`
      case 'cancelled':
        return `${baseClasses} bg-gray-100 text-gray-800`
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`
    }
  }

  const formatAmount = (amount: number, currency: string = 'KES') => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getDaysOverdue = (dueDate: string, status: string) => {
    if (status !== 'overdue') return null
    const due = new Date(dueDate)
    const now = new Date()
    const diffTime = now.getTime() - due.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         invoice.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    
    let matchesDate = true
    if (dateFilter !== 'all') {
      const invoiceDate = new Date(invoice.createdAt)
      const now = new Date()
      
      switch (dateFilter) {
        case 'this-month':
          matchesDate = invoiceDate.getMonth() === now.getMonth() && 
                       invoiceDate.getFullYear() === now.getFullYear()
          break
        case 'last-3-months':
          const threeMonthsAgo = new Date()
          threeMonthsAgo.setMonth(now.getMonth() - 3)
          matchesDate = invoiceDate >= threeMonthsAgo
          break
        case 'this-year':
          matchesDate = invoiceDate.getFullYear() === now.getFullYear()
          break
      }
    }
    
    return matchesSearch && matchesStatus && matchesDate
  })

  const handleDownloadInvoice = (invoice: Invoice) => {
    // Simulate invoice download
    alert(`Downloading invoice ${invoice.invoiceNumber}...`)
  }

  const totalAmount = filteredInvoices.reduce((sum, invoice) => sum + invoice.amount, 0)
  const paidAmount = filteredInvoices
    .filter(invoice => invoice.status === 'paid')
    .reduce((sum, invoice) => sum + invoice.amount, 0)
  const outstandingAmount = filteredInvoices
    .filter(invoice => invoice.status === 'pending' || invoice.status === 'overdue')
    .reduce((sum, invoice) => sum + invoice.amount, 0)

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div>
            <h2 className="text-xl font-semibold text-white">All Invoices</h2>
            <p className="text-gray-400 text-sm">
              {customer?.firstName} {customer?.lastName} • {customer?.customerCode}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-md transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="p-6 border-b border-slate-700">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center">
                <FileText className="h-8 w-8 text-blue-400 mr-3" />
                <div>
                  <p className="text-gray-400 text-sm">Total Amount</p>
                  <p className="text-white text-lg font-semibold">{formatAmount(totalAmount)}</p>
                </div>
              </div>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 text-green-400 mr-3" />
                <div>
                  <p className="text-gray-400 text-sm">Paid Amount</p>
                  <p className="text-white text-lg font-semibold">{formatAmount(paidAmount)}</p>
                </div>
              </div>
            </div>
            <div className="bg-slate-700 rounded-lg p-4">
              <div className="flex items-center">
                <AlertCircle className="h-8 w-8 text-yellow-400 mr-3" />
                <div>
                  <p className="text-gray-400 text-sm">Outstanding</p>
                  <p className="text-white text-lg font-semibold">{formatAmount(outstandingAmount)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search invoices..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Time</option>
              <option value="this-month">This Month</option>
              <option value="last-3-months">Last 3 Months</option>
              <option value="this-year">This Year</option>
            </select>
          </div>
        </div>

        {/* Invoice List */}
        <div className="overflow-auto max-h-96">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <span className="ml-3 text-gray-400">Loading invoices...</span>
            </div>
          ) : filteredInvoices.length > 0 ? (
            <div className="divide-y divide-slate-700">
              {filteredInvoices.map((invoice) => (
                <div key={invoice.id} className="p-6 hover:bg-slate-700/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {getStatusIcon(invoice.status)}
                      <div>
                        <div className="flex items-center space-x-3">
                          <h3 className="text-white font-medium">{invoice.invoiceNumber}</h3>
                          <span className={getStatusBadge(invoice.status)}>
                            {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                          </span>
                          {invoice.status === 'overdue' && (
                            <span className="text-red-400 text-sm">
                              {getDaysOverdue(invoice.dueDate, invoice.status)} days overdue
                            </span>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm mt-1">{invoice.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-400 mt-2">
                          <span>Service: {invoice.servicePeriod}</span>
                          <span>•</span>
                          <span>Due: {formatDate(invoice.dueDate)}</span>
                          {invoice.paidAt && (
                            <>
                              <span>•</span>
                              <span className="text-green-400">Paid: {formatDate(invoice.paidAt)}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-white font-semibold text-lg">
                          {formatAmount(invoice.amount, invoice.currency)}
                        </p>
                        <p className="text-gray-400 text-sm">
                          Created: {formatDate(invoice.createdAt)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDownloadInvoice(invoice)}
                        className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
                        title="Download Invoice"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400">No invoices found matching your criteria</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-700 bg-slate-800">
          <div className="flex justify-between items-center">
            <p className="text-gray-400 text-sm">
              Showing {filteredInvoices.length} of {invoices.length} invoices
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

export default CustomerInvoices 