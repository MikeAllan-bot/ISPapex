import React, { useEffect, useState, useMemo } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { useNavigate } from 'react-router-dom'
import { Customer, CustomerSearchParams } from '../../types'
import { useCustomerStore } from '../../store/customerStore'
import { DataTable } from '../common/DataTable'

const CustomerList: React.FC = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  
  const {
    customers,
    loading,
    error,
    currentPage,
    pageSize,
    totalPages,
    totalCustomers,
    searchParams,
    fetchCustomers,
    setSearchParams,
    suspendCustomer,
    activateCustomer,
    deleteCustomer,
    clearError
  } = useCustomerStore()

  // Fetch customers on component mount
  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  // Handle search
  const handleSearch = (query: string) => {
    setSearchQuery(query)
    const newParams: CustomerSearchParams = {
      ...searchParams,
      search: query || undefined,
      page: 1
    }
    setSearchParams(newParams)
    fetchCustomers(newParams)
  }

  // Handle status filter
  const handleStatusFilter = (status: 'all' | 'active' | 'suspended') => {
    const newParams: CustomerSearchParams = {
      ...searchParams,
      status,
      page: 1
    }
    setSearchParams(newParams)
    fetchCustomers(newParams)
  }

  // Handle pagination
  const handlePageChange = (page: number) => {
    const newParams: CustomerSearchParams = {
      ...searchParams,
      page: page + 1 // Convert to 1-based indexing
    }
    setSearchParams(newParams)
    fetchCustomers(newParams)
  }

  // Handle page size change
  const handlePageSizeChange = (size: number) => {
    const newParams: CustomerSearchParams = {
      ...searchParams,
      size,
      page: 1
    }
    setSearchParams(newParams)
    fetchCustomers(newParams)
  }

  // Handle customer actions
  const handleSuspendCustomer = async (customer: Customer) => {
    if (confirm(`Are you sure you want to suspend ${customer.firstName} ${customer.lastName}?`)) {
      await suspendCustomer(customer.id, 'Suspended by admin')
    }
  }

  const handleActivateCustomer = async (customer: Customer) => {
    await activateCustomer(customer.id)
  }

  const handleDeleteCustomer = async (customer: Customer) => {
    if (confirm(`Are you sure you want to delete ${customer.firstName} ${customer.lastName}? This action cannot be undone.`)) {
      await deleteCustomer(customer.id)
    }
  }

  // Table columns definition
  const columns = useMemo<ColumnDef<Customer>[]>(() => [
    {
      accessorKey: 'customerCode',
      header: 'Customer ID',
      cell: ({ row }) => (
        <span className="font-mono text-blue-400">{row.getValue('customerCode')}</span>
      ),
    },
    {
      id: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-white">
            {row.original.firstName} {row.original.lastName}
          </div>
          {row.original.email && (
            <div className="text-sm text-gray-400">{row.original.email}</div>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: ({ row }) => (
        <span className="font-mono">{row.getValue('phone')}</span>
      ),
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => {
        const isActive = row.getValue('isActive') as boolean
        return (
          <span
            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
              isActive
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {isActive ? 'Active' : 'Suspended'}
          </span>
        )
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: ({ row }) => {
        const date = new Date(row.getValue('createdAt') as string)
        return (
          <span className="text-sm text-gray-400">
            {date.toLocaleDateString()}
          </span>
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const customer = row.original
        return (
          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/customers/${customer.id}`)
              }}
              className="text-blue-400 hover:text-blue-300 text-sm"
              title="View Details"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </button>
            
            <button
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/customers/${customer.id}/edit`)
              }}
              className="text-yellow-400 hover:text-yellow-300 text-sm"
              title="Edit"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>

            {customer.isActive ? (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleSuspendCustomer(customer)
                }}
                className="text-orange-400 hover:text-orange-300 text-sm"
                title="Suspend"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleActivateCustomer(customer)
                }}
                className="text-green-400 hover:text-green-300 text-sm"
                title="Activate"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation()
                handleDeleteCustomer(customer)
              }}
              className="text-red-400 hover:text-red-300 text-sm"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )
      },
    },
  ], [navigate])

  // Handle row click to view customer details
  const handleRowClick = (customer: Customer) => {
    navigate(`/customers/${customer.id}`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Customers</h1>
          <p className="mt-2 text-gray-400">Manage your ISP customers</p>
        </div>
        
        <button
          onClick={() => navigate('/customers/new')}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Customer
        </button>
      </div>

      {/* Filters */}
      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
        <div className="flex items-center space-x-4">
          <div className="flex-1 max-w-md">
            <label htmlFor="search" className="block text-sm font-medium text-gray-300 mb-1">
              Search Customers
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                id="search"
                type="text"
                placeholder="Search by name, email, phone, or customer ID..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-300 mb-1">
              Status Filter
            </label>
            <select
              id="status"
              value={searchParams.status || 'all'}
              onChange={(e) => handleStatusFilter(e.target.value as 'all' | 'active' | 'suspended')}
              className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Customers</option>
              <option value="active">Active Only</option>
              <option value="suspended">Suspended Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-900 border border-red-700 rounded-md p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm text-red-200">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={clearError}
                className="text-red-400 hover:text-red-300"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={customers}
        loading={loading}
        error={error}
        onRowClick={handleRowClick}
        pagination={{
          pageIndex: currentPage - 1, // Convert to 0-based indexing
          pageSize,
          pageCount: totalPages,
          total: totalCustomers,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange
        }}
      />
    </div>
  )
}

export default CustomerList 