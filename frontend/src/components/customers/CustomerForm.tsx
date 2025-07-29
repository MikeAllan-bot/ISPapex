import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { Customer, CustomerCreateData, CustomerUpdateData } from '../../types'
import { useCustomerStore } from '../../store/customerStore'
import { LoadingSpinner } from '../common/LoadingSpinner'

// Validation schema
const customerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50, 'First name must be less than 50 characters'),
  lastName: z.string().min(1, 'Last name is required').max(50, 'Last name must be less than 50 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().min(10, 'Phone number must be at least 10 characters').max(15, 'Phone number must be less than 15 characters'),
  address: z.string().max(500, 'Address must be less than 500 characters').optional().or(z.literal('')),
  idNumber: z.string().max(20, 'ID number must be less than 20 characters').optional().or(z.literal(''))
})

type CustomerFormData = z.infer<typeof customerSchema>

interface CustomerFormProps {
  customer?: Customer | null
  mode: 'create' | 'edit'
  onSuccess?: () => void
  onCancel?: () => void
}

const CustomerForm: React.FC<CustomerFormProps> = ({ 
  customer, 
  mode, 
  onSuccess, 
  onCancel 
}) => {
  const navigate = useNavigate()
  const { createCustomer, updateCustomer, loading, error, clearError } = useCustomerStore()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      idNumber: ''
    }
  })

  // Populate form when editing
  useEffect(() => {
    if (mode === 'edit' && customer) {
      setValue('firstName', customer.firstName)
      setValue('lastName', customer.lastName)
      setValue('email', customer.email || '')
      setValue('phone', customer.phone)
      setValue('address', customer.address || '')
      setValue('idNumber', customer.idNumber || '')
    }
  }, [customer, mode, setValue])

  // Clear error when component mounts
  useEffect(() => {
    clearError()
  }, [clearError])

  const onSubmit = async (data: CustomerFormData) => {
    try {
      clearError()
      
      // Clean up empty strings
      const cleanData = Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, value === '' ? undefined : value])
      ) as CustomerCreateData | CustomerUpdateData

      if (mode === 'create') {
        await createCustomer(cleanData as CustomerCreateData)
      } else if (mode === 'edit' && customer) {
        await updateCustomer(customer.id, cleanData as CustomerUpdateData)
      }

      // Success - redirect or call success callback
      if (onSuccess) {
        onSuccess()
      } else {
        navigate('/customers')
      }
    } catch (error) {
      // Error is handled by the store
      console.error('Form submission error:', error)
    }
  }

  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    } else {
      navigate('/customers')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          {mode === 'create' ? 'Add New Customer' : 'Edit Customer'}
        </h1>
        <p className="mt-2 text-gray-400">
          {mode === 'create' 
            ? 'Create a new customer account with their contact information'
            : 'Update customer information and contact details'
          }
        </p>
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
            <div className="ml-3">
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

      {/* Form */}
      <div className="bg-slate-800 shadow-lg rounded-lg border border-slate-700">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-2">
                First Name *
              </label>
              <input
                id="firstName"
                type="text"
                {...register('firstName')}
                className={`block w-full px-3 py-2 border rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.firstName ? 'border-red-500' : 'border-slate-600'
                }`}
                placeholder="Enter first name"
              />
              {errors.firstName && (
                <p className="mt-1 text-sm text-red-400">{errors.firstName.message}</p>
              )}
            </div>

            {/* Last Name */}
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-2">
                Last Name *
              </label>
              <input
                id="lastName"
                type="text"
                {...register('lastName')}
                className={`block w-full px-3 py-2 border rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.lastName ? 'border-red-500' : 'border-slate-600'
                }`}
                placeholder="Enter last name"
              />
              {errors.lastName && (
                <p className="mt-1 text-sm text-red-400">{errors.lastName.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                {...register('email')}
                className={`block w-full px-3 py-2 border rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.email ? 'border-red-500' : 'border-slate-600'
                }`}
                placeholder="customer@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2">
                Phone Number *
              </label>
              <input
                id="phone"
                type="tel"
                {...register('phone')}
                className={`block w-full px-3 py-2 border rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.phone ? 'border-red-500' : 'border-slate-600'
                }`}
                placeholder="+254712345678"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-400">{errors.phone.message}</p>
              )}
            </div>

            {/* ID Number */}
            <div>
              <label htmlFor="idNumber" className="block text-sm font-medium text-gray-300 mb-2">
                ID Number
              </label>
              <input
                id="idNumber"
                type="text"
                {...register('idNumber')}
                className={`block w-full px-3 py-2 border rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.idNumber ? 'border-red-500' : 'border-slate-600'
                }`}
                placeholder="12345678"
              />
              {errors.idNumber && (
                <p className="mt-1 text-sm text-red-400">{errors.idNumber.message}</p>
              )}
            </div>
          </div>

          {/* Address */}
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-2">
              Address
            </label>
            <textarea
              id="address"
              rows={3}
              {...register('address')}
              className={`block w-full px-3 py-2 border rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                errors.address ? 'border-red-500' : 'border-slate-600'
              }`}
              placeholder="Enter customer address..."
            />
            {errors.address && (
              <p className="mt-1 text-sm text-red-400">{errors.address.message}</p>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-slate-700">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting || loading}
              className="px-4 py-2 text-sm font-medium text-gray-300 bg-slate-600 border border-slate-500 rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {(isSubmitting || loading) && (
                <LoadingSpinner size="small" className="mr-2" />
              )}
              {mode === 'create' ? 'Create Customer' : 'Update Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CustomerForm 