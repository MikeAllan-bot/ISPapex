import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCustomerStore } from '../store/customerStore'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

const CustomerDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { 
    selectedCustomer, 
    loading, 
    error, 
    fetchCustomer, 
    suspendCustomer, 
    activateCustomer,
    clearError 
  } = useCustomerStore()

  useEffect(() => {
    if (id) {
      fetchCustomer(id)
    } else {
      navigate('/customers')
    }
  }, [id, fetchCustomer, navigate])

  useEffect(() => {
    clearError()
  }, [clearError])

  const handleSuspend = async () => {
    if (selectedCustomer && confirm(`Are you sure you want to suspend ${selectedCustomer.firstName} ${selectedCustomer.lastName}?`)) {
      await suspendCustomer(selectedCustomer.id, 'Suspended by admin')
    }
  }

  const handleActivate = async () => {
    if (selectedCustomer) {
      await activateCustomer(selectedCustomer.id)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <LoadingSpinner size="large" className="mx-auto mb-4" />
          <p className="text-gray-400">Loading customer details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-500 mb-2">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-red-400 mb-2">Error Loading Customer</h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => navigate('/customers')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Customers
          </button>
        </div>
      </div>
    )
  }

  if (!selectedCustomer) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h3 className="text-lg font-medium text-gray-400 mb-2">Customer Not Found</h3>
          <p className="text-gray-500 mb-4">The customer you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/customers')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Back to Customers
          </button>
        </div>
      </div>
    )
  }

  const customer = selectedCustomer

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {customer.firstName} {customer.lastName}
          </h1>
          <p className="mt-2 text-gray-400">Customer ID: {customer.customerCode}</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate(`/customers/${customer.id}/edit`)}
            className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>

          {customer.isActive ? (
            <button
              onClick={handleSuspend}
              className="inline-flex items-center px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-md hover:bg-orange-700"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Suspend
            </button>
          ) : (
            <button
              onClick={handleActivate}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Activate
            </button>
          )}

          <button
            onClick={() => navigate('/customers')}
            className="inline-flex items-center px-4 py-2 bg-slate-600 text-white text-sm font-medium rounded-md hover:bg-slate-700"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to List
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-slate-800 shadow-lg rounded-lg border border-slate-700">
            <div className="px-6 py-4 border-b border-slate-700">
              <h3 className="text-lg font-medium text-white">Customer Information</h3>
            </div>
            <div className="p-6">
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-400">Full Name</dt>
                  <dd className="mt-1 text-sm text-white">{customer.firstName} {customer.lastName}</dd>
                </div>
                
                <div>
                  <dt className="text-sm font-medium text-gray-400">Customer Code</dt>
                  <dd className="mt-1 text-sm text-blue-400 font-mono">{customer.customerCode}</dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-400">Email</dt>
                  <dd className="mt-1 text-sm text-white">{customer.email || 'Not provided'}</dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-400">Phone</dt>
                  <dd className="mt-1 text-sm text-white font-mono">{customer.phone}</dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-400">ID Number</dt>
                  <dd className="mt-1 text-sm text-white">{customer.idNumber || 'Not provided'}</dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-400">Status</dt>
                  <dd className="mt-1">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                        customer.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {customer.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </dd>
                </div>

                <div className="md:col-span-2">
                  <dt className="text-sm font-medium text-gray-400">Address</dt>
                  <dd className="mt-1 text-sm text-white">{customer.address || 'Not provided'}</dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-400">Created</dt>
                  <dd className="mt-1 text-sm text-white">
                    {new Date(customer.createdAt).toLocaleDateString()} at{' '}
                    {new Date(customer.createdAt).toLocaleTimeString()}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-400">Last Updated</dt>
                  <dd className="mt-1 text-sm text-white">
                    {new Date(customer.updatedAt).toLocaleDateString()} at{' '}
                    {new Date(customer.updatedAt).toLocaleTimeString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Services Section */}
          <div className="bg-slate-800 shadow-lg rounded-lg border border-slate-700">
            <div className="px-6 py-4 border-b border-slate-700">
              <h3 className="text-lg font-medium text-white">Services</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-400">Service history and current plans will be displayed here.</p>
            </div>
          </div>

          {/* Payment History */}
          <div className="bg-slate-800 shadow-lg rounded-lg border border-slate-700">
            <div className="px-6 py-4 border-b border-slate-700">
              <h3 className="text-lg font-medium text-white">Payment History</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-400">Payment history will be displayed here.</p>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-slate-800 shadow-lg rounded-lg border border-slate-700">
            <div className="px-6 py-4 border-b border-slate-700">
              <h3 className="text-lg font-medium text-white">Quick Actions</h3>
            </div>
            <div className="p-6 space-y-3">
              <button className="w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-blue-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  <span className="text-sm text-white">Add Service</span>
                </div>
              </button>

              <button className="w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-green-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span className="text-sm text-white">Record Payment</span>
                </div>
              </button>

              <button className="w-full text-left px-4 py-3 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-yellow-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span className="text-sm text-white">Send Message</span>
                </div>
              </button>
            </div>
          </div>

          {/* Activity Log */}
          <div className="bg-slate-800 shadow-lg rounded-lg border border-slate-700">
            <div className="px-6 py-4 border-b border-slate-700">
              <h3 className="text-lg font-medium text-white">Recent Activity</h3>
            </div>
            <div className="p-6">
              <p className="text-gray-400">Activity timeline will be displayed here.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomerDetails 