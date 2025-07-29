import React, { useState, useEffect } from 'react'
import { Smartphone, Check, Clock, X, AlertCircle, RefreshCw } from 'lucide-react'
import { Customer, MpesaPaymentRequest, MpesaPaymentResponse } from '../../types'
import { paymentAPI } from '../../services/api'
import { LoadingSpinner } from '../common/LoadingSpinner'

interface MpesaSTKPushProps {
  customer: Customer
  amount: number
  invoiceId?: string
  onSuccess: (paymentId: string) => void
  onCancel: () => void
  onError: (error: string) => void
}

type PaymentStep = 'initiate' | 'pending' | 'success' | 'failed' | 'timeout'

const MpesaSTKPush: React.FC<MpesaSTKPushProps> = ({
  customer,
  amount,
  invoiceId: _invoiceId,
  onSuccess,
  onCancel,
  onError
}) => {
  const [step, setStep] = useState<PaymentStep>('initiate')
  const [phoneNumber, setPhoneNumber] = useState(customer.phone || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checkoutRequestId, setCheckoutRequestId] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState(120) // 2 minutes timeout
  const [_paymentResponse, setPaymentResponse] = useState<MpesaPaymentResponse | null>(null)

  // Countdown timer for payment timeout
  useEffect(() => {
    if (step === 'pending' && timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (step === 'pending' && timeRemaining === 0) {
      setStep('timeout')
    }
  }, [step, timeRemaining])

  // Simulate payment status checking
  useEffect(() => {
    if (step === 'pending' && checkoutRequestId) {
      // Simulate payment completion after random time (10-30 seconds)
      const completionTime = Math.random() * 20000 + 10000
      const timer = setTimeout(() => {
        // 85% success rate simulation
        if (Math.random() > 0.15) {
          setStep('success')
          onSuccess('payment_' + Date.now())
        } else {
          setStep('failed')
        }
      }, completionTime)

      return () => clearTimeout(timer)
    }
  }, [step, checkoutRequestId, onSuccess])

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatPhoneNumber = (phone: string) => {
    // Remove any non-digit characters
    let formatted = phone.replace(/\D/g, '')
    
    // Handle Kenyan numbers
    if (formatted.startsWith('0')) {
      formatted = '254' + formatted.substring(1)
    } else if (formatted.startsWith('254')) {
      // Already properly formatted
    } else if (formatted.length === 9) {
      // Assume it's a Kenyan number without country code
      formatted = '254' + formatted
    }
    return '+' + formatted
  }

  const handleInitiatePayment = async () => {
    if (!phoneNumber.trim()) {
      setError('Phone number is required')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const formattedPhone = formatPhoneNumber(phoneNumber)
      
      const paymentData: MpesaPaymentRequest = {
        customerId: customer.id,
        amount,
        phoneNumber: formattedPhone,
        accountReference: customer.customerCode,
        transactionDesc: `Payment for ${customer.firstName} ${customer.lastName}`
      }

      const response = await paymentAPI.initiateMpesa(paymentData)
      
      if (response.success) {
        setPaymentResponse(response.data)
        setCheckoutRequestId(response.data.checkoutRequestID)
        setStep('pending')
        setTimeRemaining(120) // Reset timer
      } else {
        throw new Error('Failed to initiate payment')
      }
    } catch (err: any) {
      const errorMessage = err.error?.message || 'Failed to initiate M-Pesa payment'
      setError(errorMessage)
      onError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleRetry = () => {
    setStep('initiate')
    setError(null)
    setCheckoutRequestId(null)
    setPaymentResponse(null)
    setTimeRemaining(120)
  }

  const renderStepContent = () => {
    switch (step) {
      case 'initiate':
        return (
          <div>
            <div className="flex items-center justify-center mb-4">
              <Smartphone className="h-12 w-12 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2 text-center">
              M-Pesa STK Push Payment
            </h3>
            
            {/* Simulation Disclaimer */}
            <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-3 mb-4">
              <div className="flex items-center">
                <AlertCircle className="h-4 w-4 text-yellow-400 mr-2 flex-shrink-0" />
                <p className="text-sm text-yellow-200">
                  <strong>Demo Mode:</strong> This is a simulation. No real STK Push will be sent. 
                  The system will randomly simulate success/failure after 10-30 seconds.
                </p>
              </div>
            </div>

            <p className="text-gray-300 mb-4 text-center">
              Amount: <span className="font-semibold text-white">KES {amount.toLocaleString()}</span>
            </p>

            {error && (
              <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3 mb-4">
                <div className="flex items-center">
                  <X className="h-4 w-4 text-red-400 mr-2" />
                  <p className="text-sm text-red-200">{error}</p>
                </div>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+254712345678"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleInitiatePayment}
                disabled={loading || !phoneNumber.trim()}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <LoadingSpinner size="small" />
                ) : (
                  <>
                    <Smartphone className="w-4 h-4 mr-2" />
                    Initiate Payment
                  </>
                )}
              </button>
              <button
                onClick={onCancel}
                disabled={loading}
                className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )

      case 'pending':
        return (
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="relative">
                <Smartphone className="h-12 w-12 text-green-500 animate-pulse" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-ping"></div>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Payment Request Sent
            </h3>
            
            {/* Simulation Notice */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 mb-4">
              <div className="flex items-center justify-center">
                <Clock className="h-4 w-4 text-blue-400 mr-2" />
                <p className="text-sm text-blue-200">
                  Simulating M-Pesa STK Push - will complete automatically
                </p>
              </div>
            </div>

            <p className="text-gray-300 mb-4">
              Checkout Request ID: <span className="font-mono text-sm text-green-400">{checkoutRequestId}</span>
            </p>
            <p className="text-gray-300 mb-4">
              Please check your phone for the M-Pesa prompt and enter your PIN to complete the payment.
            </p>
            
            <div className="flex items-center justify-center mb-4">
              <Clock className="w-4 h-4 text-orange-400 mr-2" />
              <span className="text-orange-400 font-medium">
                Time remaining: {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
              </span>
            </div>

            <button
              onClick={onCancel}
              className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              Cancel Payment
            </button>
          </div>
        )

      case 'success':
        return (
          <div className="space-y-6 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-10 h-10 text-green-600" />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-green-400 mb-2">Payment Successful!</h3>
              <p className="text-gray-400">
                Your M-Pesa payment of {formatAmount(amount)} has been processed successfully.
              </p>
            </div>

            {/* Payment confirmation details */}
            <div className="bg-green-900 border border-green-700 rounded-lg p-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-200">Amount Paid:</span>
                  <span className="text-green-100 font-semibold">{formatAmount(amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-200">Phone Number:</span>
                  <span className="text-green-100">{formatPhoneNumber(phoneNumber)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-200">Transaction ID:</span>
                  <span className="text-green-100 font-mono">MPX{Date.now()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-200">Time:</span>
                  <span className="text-green-100">{new Date().toLocaleTimeString()}</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-400">
              A confirmation SMS will be sent to your phone shortly.
            </p>
          </div>
        )

      case 'failed':
        return (
          <div className="space-y-6 text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <X className="w-10 h-10 text-red-600" />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-red-400 mb-2">Payment Failed</h3>
              <p className="text-gray-400 mb-4">
                Your M-Pesa payment could not be processed.
              </p>
              <div className="bg-red-900 border border-red-700 rounded-lg p-4">
                <div className="text-sm space-y-1">
                  <p className="text-red-200">Possible reasons:</p>
                  <ul className="text-red-300 text-xs space-y-1 list-disc list-inside">
                    <li>Insufficient funds in M-Pesa account</li>
                    <li>Incorrect PIN entered</li>
                    <li>Payment cancelled by user</li>
                    <li>Network or system timeout</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={onCancel}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-300 bg-slate-600 border border-slate-500 rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
              >
                Close
              </button>
              <button
                onClick={handleRetry}
                className="flex-1 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </button>
            </div>
          </div>
        )

      case 'timeout':
        return (
          <div className="space-y-6 text-center">
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto">
              <Clock className="w-10 h-10 text-yellow-600" />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-yellow-400 mb-2">Payment Timeout</h3>
              <p className="text-gray-400 mb-4">
                The payment request has expired. Please try again.
              </p>
              <div className="bg-yellow-900 border border-yellow-700 rounded-lg p-4">
                <p className="text-yellow-200 text-sm">
                  STK Push requests expire after 2 minutes. Make sure to complete the payment promptly when prompted on your phone.
                </p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={onCancel}
                className="flex-1 px-4 py-2 text-sm font-medium text-gray-300 bg-slate-600 border border-slate-500 rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500"
              >
                Close
              </button>
              <button
                onClick={handleRetry}
                className="flex-1 inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </button>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-lg border border-slate-700 w-full max-w-md">
        <div className="p-6">
          {renderStepContent()}
        </div>
      </div>
    </div>
  )
}

export default MpesaSTKPush 