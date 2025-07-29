import React, { useState } from 'react'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  CreditCard, 
  Save, 
  X, 
  Eye, 
  EyeOff,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { useCustomerAuthStore, CustomerUser } from '../../store/customerAuthStore'

interface CustomerProfileUpdateProps {
  onClose: () => void
}

const CustomerProfileUpdate: React.FC<CustomerProfileUpdateProps> = ({ onClose }) => {
  const { customer, updateProfile } = useCustomerAuthStore()
  const [formData, setFormData] = useState<Partial<CustomerUser>>({
    firstName: customer?.firstName || '',
    lastName: customer?.lastName || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [showContactInfo, setShowContactInfo] = useState(false)

  const handleInputChange = (field: keyof CustomerUser, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError(null)
    setSuccess(false)
  }

  const validateForm = () => {
    if (!formData.firstName?.trim()) {
      throw new Error('First name is required')
    }
    if (!formData.lastName?.trim()) {
      throw new Error('Last name is required')
    }
    if (!formData.email?.trim()) {
      throw new Error('Email is required')
    }
    if (!formData.phone?.trim()) {
      throw new Error('Phone number is required')
    }
    if (!formData.address?.trim()) {
      throw new Error('Address is required')
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email!)) {
      throw new Error('Please enter a valid email address')
    }

    // Validate phone format (Kenyan numbers)
    const phoneRegex = /^\+254[0-9]{9}$/
    if (!phoneRegex.test(formData.phone!)) {
      throw new Error('Phone number must be in format +254XXXXXXXXX')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      validateForm()
      await updateProfile(formData)
      setSuccess(true)
      setTimeout(() => {
        onClose()
      }, 2000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const hasChanges = () => {
    if (!customer) return false
    return (
      formData.firstName !== customer.firstName ||
      formData.lastName !== customer.lastName ||
      formData.email !== customer.email ||
      formData.phone !== customer.phone ||
      formData.address !== customer.address
    )
  }

  if (!customer) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 border border-slate-700 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div>
            <h2 className="text-xl font-semibold text-white">Update Profile</h2>
            <p className="text-gray-400 text-sm">
              Update your personal information and contact details
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-700 rounded-md transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Success Message */}
          {success && (
            <div className="mb-6 bg-green-900 border border-green-700 rounded-md p-4">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                <p className="text-sm text-green-200">
                  Profile updated successfully! Closing...
                </p>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-900 border border-red-700 rounded-md p-4">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                <p className="text-sm text-red-200">{error}</p>
              </div>
            </div>
          )}

          {/* Customer Info (Read-only) */}
          <div className="mb-6 p-4 bg-slate-700 rounded-lg">
            <h3 className="text-white font-medium mb-3 flex items-center">
              <CreditCard className="h-5 w-5 mr-2" />
              Account Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400">Customer Code</p>
                <p className="text-white font-mono">{customer.customerCode}</p>
              </div>
              <div>
                <p className="text-gray-400">ID Number</p>
                <p className="text-white font-mono">{customer.idNumber}</p>
              </div>
              <div>
                <p className="text-gray-400">Account Status</p>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {customer.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div>
                <p className="text-gray-400">Member Since</p>
                <p className="text-white">
                  {new Date(customer.createdAt).toLocaleDateString('en-KE', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="mb-6">
            <h3 className="text-white font-medium mb-4 flex items-center">
              <User className="h-5 w-5 mr-2" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-2">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-600 bg-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your first name"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-2">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-600 bg-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your last name"
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-medium flex items-center">
                <Phone className="h-5 w-5 mr-2" />
                Contact Information
              </h3>
              <button
                type="button"
                onClick={() => setShowContactInfo(!showContactInfo)}
                className="text-blue-400 hover:text-blue-300 text-sm flex items-center"
              >
                {showContactInfo ? (
                  <>
                    <EyeOff className="h-4 w-4 mr-1" />
                    Hide
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4 mr-1" />
                    Show
                  </>
                )}
              </button>
            </div>

            {showContactInfo && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-600 bg-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="your.email@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-600 bg-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="+254712345678"
                    />
                  </div>
                  <p className="text-gray-400 text-xs mt-1">
                    Phone number is used for account verification and M-Pesa payments
                  </p>
                </div>

                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-300 mb-2">
                    Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 pt-2 pointer-events-none">
                      <MapPin className="h-5 w-5 text-gray-400" />
                    </div>
                    <textarea
                      id="address"
                      required
                      rows={3}
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-600 bg-slate-700 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      placeholder="Enter your full address"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Important Notice */}
          <div className="mb-6 p-4 bg-yellow-900 border border-yellow-700 rounded-md">
            <div className="flex items-start">
              <AlertCircle className="h-5 w-5 text-yellow-400 mt-0.5 mr-2 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-yellow-200 mb-1">Important Notice</h4>
                <ul className="text-xs text-yellow-300 space-y-1">
                  <li>• Your phone number is used for M-Pesa payments and must be accurate</li>
                  <li>• Email address will be used for service notifications and invoices</li>
                  <li>• Changes to contact information may require verification</li>
                  <li>• Address changes may affect service delivery location</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-600 text-gray-300 rounded-md hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !hasChanges() || success}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Updating...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>

          {!hasChanges() && !success && (
            <p className="text-gray-400 text-sm text-center mt-3">
              Make changes to your profile information to enable the save button
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

export default CustomerProfileUpdate 