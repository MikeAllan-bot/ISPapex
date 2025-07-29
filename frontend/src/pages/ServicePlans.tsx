import React, { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, Wifi, Clock, DollarSign } from 'lucide-react'
import { ServicePlan } from '../types'
import { servicePlanAPI } from '../services/api'
import { LoadingSpinner } from '../components/common/LoadingSpinner'

const ServicePlans: React.FC = () => {
  const [servicePlans, setServicePlans] = useState<ServicePlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingPlan, setEditingPlan] = useState<ServicePlan | null>(null)

  useEffect(() => {
    fetchServicePlans()
  }, [])

  const fetchServicePlans = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await servicePlanAPI.getAll()
      if (response.success) {
        setServicePlans(response.data)
      }
    } catch (err: any) {
      setError(err.error?.message || 'Failed to fetch service plans')
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePlan = () => {
    setEditingPlan(null)
    setShowCreateForm(true)
  }

  const handleEditPlan = (plan: ServicePlan) => {
    setEditingPlan(plan)
    setShowCreateForm(true)
  }

  const handleDeletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this service plan?')) {
      return
    }

    try {
      await servicePlanAPI.delete(planId)
      await fetchServicePlans()
    } catch (err: any) {
      setError(err.error?.message || 'Failed to delete service plan')
    }
  }

  const handleFormSuccess = () => {
    setShowCreateForm(false)
    setEditingPlan(null)
    fetchServicePlans()
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0
    }).format(price)
  }

  const formatSpeed = (speed: number) => {
    return `${speed} Mbps`
  }

  const formatDataLimit = (limit?: number) => {
    if (!limit) return 'Unlimited'
    if (limit >= 1000) return `${limit / 1000} TB`
    return `${limit} GB`
  }

  const getBillingCycleColor = (cycle: string) => {
    switch (cycle) {
      case 'daily': return 'bg-green-100 text-green-800 border-green-200'
      case 'weekly': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'monthly': return 'bg-blue-100 text-blue-800 border-blue-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="large" />
        <span className="ml-3 text-gray-400">Loading service plans...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Service Plans</h1>
          <p className="mt-2 text-gray-400">Manage internet service plans and pricing</p>
        </div>
        <button
          onClick={handleCreatePlan}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Service Plan
        </button>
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
                onClick={() => setError(null)}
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

      {/* Service Plans Grid */}
      {servicePlans.length === 0 ? (
        <div className="text-center py-12">
          <Wifi className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-300">No service plans</h3>
          <p className="mt-1 text-sm text-gray-400">Get started by creating your first service plan.</p>
          <div className="mt-6">
            <button
              onClick={handleCreatePlan}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Service Plan
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicePlans.map((plan) => (
            <div
              key={plan.id}
              className="bg-slate-800 border border-slate-700 rounded-lg p-6 hover:border-slate-600 transition-colors"
            >
              {/* Plan Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">{plan.name}</h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleEditPlan(plan)}
                    className="p-1 text-gray-400 hover:text-blue-400 rounded"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeletePlan(plan.id)}
                    className="p-1 text-gray-400 hover:text-red-400 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Plan Description */}
              {plan.description && (
                <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
              )}

              {/* Plan Details */}
              <div className="space-y-3">
                {/* Speed */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Wifi className="w-4 h-4 text-blue-400 mr-2" />
                    <span className="text-sm text-gray-300">Speed</span>
                  </div>
                  <span className="text-sm font-medium text-white">
                    {formatSpeed(plan.downloadSpeed)} / {formatSpeed(plan.uploadSpeed)}
                  </span>
                </div>

                {/* Data Limit */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="w-4 h-4 text-green-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                    </svg>
                    <span className="text-sm text-gray-300">Data</span>
                  </div>
                  <span className="text-sm font-medium text-white">
                    {formatDataLimit(plan.dataLimit)}
                  </span>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <DollarSign className="w-4 h-4 text-yellow-400 mr-2" />
                    <span className="text-sm text-gray-300">Price</span>
                  </div>
                  <span className="text-lg font-bold text-white">
                    {formatPrice(plan.price)}
                  </span>
                </div>

                {/* Billing Cycle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 text-purple-400 mr-2" />
                    <span className="text-sm text-gray-300">Billing</span>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getBillingCycleColor(plan.billingCycle)}`}>
                    {plan.billingCycle.charAt(0).toUpperCase() + plan.billingCycle.slice(1)}
                  </span>
                </div>
              </div>

              {/* Plan Footer */}
              <div className="mt-6 pt-4 border-t border-slate-700">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Created {new Date(plan.createdAt).toLocaleDateString()}</span>
                  <span className={`px-2 py-1 rounded ${plan.isActive ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}`}>
                    {plan.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Form Modal */}
      {showCreateForm && (
        <ServicePlanForm
          plan={editingPlan}
          onSuccess={handleFormSuccess}
          onCancel={() => {
            setShowCreateForm(false)
            setEditingPlan(null)
          }}
        />
      )}
    </div>
  )
}

// Service Plan Form Component
interface ServicePlanFormProps {
  plan?: ServicePlan | null
  onSuccess: () => void
  onCancel: () => void
}

const ServicePlanForm: React.FC<ServicePlanFormProps> = ({ plan, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    name: plan?.name || '',
    description: plan?.description || '',
    downloadSpeed: plan?.downloadSpeed || 10,
    uploadSpeed: plan?.uploadSpeed || 5,
    dataLimit: plan?.dataLimit || '',
    price: plan?.price || 0,
    billingCycle: plan?.billingCycle || 'monthly'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const submitData = {
        ...formData,
        dataLimit: formData.dataLimit ? Number(formData.dataLimit) : undefined
      }

      if (plan) {
        await servicePlanAPI.update(plan.id, submitData)
      } else {
        await servicePlanAPI.create(submitData)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.error?.message || 'Failed to save service plan')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'downloadSpeed' || name === 'uploadSpeed' || name === 'price' 
        ? Number(value) 
        : value
    }))
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-lg border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">
              {plan ? 'Edit Service Plan' : 'Create Service Plan'}
            </h2>
            <button
              type="button"
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-300"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="bg-red-900 border border-red-700 rounded-md p-4">
              <p className="text-sm text-red-200">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Plan Name */}
            <div className="md:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                Plan Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Premium Home"
              />
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Describe this service plan..."
              />
            </div>

            {/* Download Speed */}
            <div>
              <label htmlFor="downloadSpeed" className="block text-sm font-medium text-gray-300 mb-2">
                Download Speed (Mbps) *
              </label>
              <input
                id="downloadSpeed"
                name="downloadSpeed"
                type="number"
                required
                min="1"
                value={formData.downloadSpeed}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Upload Speed */}
            <div>
              <label htmlFor="uploadSpeed" className="block text-sm font-medium text-gray-300 mb-2">
                Upload Speed (Mbps) *
              </label>
              <input
                id="uploadSpeed"
                name="uploadSpeed"
                type="number"
                required
                min="1"
                value={formData.uploadSpeed}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Data Limit */}
            <div>
              <label htmlFor="dataLimit" className="block text-sm font-medium text-gray-300 mb-2">
                Data Limit (GB)
              </label>
              <input
                id="dataLimit"
                name="dataLimit"
                type="number"
                min="1"
                value={formData.dataLimit}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Leave empty for unlimited"
              />
            </div>

            {/* Price */}
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-300 mb-2">
                Price (KES) *
              </label>
              <input
                id="price"
                name="price"
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Billing Cycle */}
            <div className="md:col-span-2">
              <label htmlFor="billingCycle" className="block text-sm font-medium text-gray-300 mb-2">
                Billing Cycle *
              </label>
              <select
                id="billingCycle"
                name="billingCycle"
                required
                value={formData.billingCycle}
                onChange={handleChange}
                className="block w-full px-3 py-2 border border-slate-600 rounded-md bg-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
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
              disabled={loading}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading && <LoadingSpinner size="small" className="mr-2" />}
              {plan ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ServicePlans 