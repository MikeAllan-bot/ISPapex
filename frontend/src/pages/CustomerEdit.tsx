import React, { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useCustomerStore } from '../store/customerStore'
import CustomerForm from '../components/customers/CustomerForm'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

const CustomerEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { selectedCustomer, loading, error, fetchCustomer } = useCustomerStore()

  useEffect(() => {
    if (id) {
      fetchCustomer(id)
    } else {
      navigate('/customers')
    }
  }, [id, fetchCustomer, navigate])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <LoadingSpinner size="large" className="mx-auto mb-4" />
          <p className="text-gray-400">Loading customer...</p>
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

  return (
    <CustomerForm 
      mode="edit" 
      customer={selectedCustomer}
    />
  )
}

export default CustomerEdit 