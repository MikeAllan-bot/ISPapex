// User and Authentication types
export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'operator' | 'viewer'
  firstName?: string
  lastName?: string
}

// Customer types
export interface Customer {
  id: string
  customerCode: string
  firstName: string
  lastName: string
  email?: string
  phone: string
  address?: string
  idNumber?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CustomerCreateData {
  firstName: string
  lastName: string
  email?: string
  phone: string
  address?: string
  idNumber?: string
}

export interface CustomerUpdateData extends Partial<CustomerCreateData> {}

// Service Plan types
export interface ServicePlan {
  id: string
  name: string
  description?: string
  downloadSpeed: number // Mbps
  uploadSpeed: number   // Mbps
  dataLimit?: number    // GB, null for unlimited
  price: number
  billingCycle: 'daily' | 'weekly' | 'monthly'
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ServicePlanCreateData {
  name: string
  description?: string
  downloadSpeed: number
  uploadSpeed: number
  dataLimit?: number
  price: number
  billingCycle: 'daily' | 'weekly' | 'monthly'
}

export interface ServicePlanUpdateData extends Partial<ServicePlanCreateData> {}

// Customer Service types
export interface CustomerService {
  id: string
  customerId: string
  servicePlanId: string
  startDate: string
  endDate?: string
  ipv4Address?: string
  ipv6Address?: string
  routerId?: string
  username: string
  status: 'active' | 'suspended' | 'expired' | 'cancelled'
  createdAt: string
  updatedAt: string
  servicePlan?: ServicePlan
}

// Invoice types
export interface Invoice {
  id: string
  invoiceNumber: string
  customerId: string
  serviceId?: string
  amount: number
  currency: string
  dueDate: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  paymentId?: string
  billingPeriodStart: string
  billingPeriodEnd: string
  lineItems: InvoiceLineItem[]
  subtotal: number
  taxAmount?: number
  discountAmount?: number
  totalAmount: number
  notes?: string
  createdAt: string
  updatedAt: string
  customer?: Customer
  service?: CustomerService
  payment?: Payment
}

export interface InvoiceLineItem {
  id: string
  description: string
  quantity: number
  unitPrice: number
  amount: number
  servicePlanId?: string
  billingPeriodStart?: string
  billingPeriodEnd?: string
}

export interface InvoiceCreateData {
  customerId: string
  serviceId?: string
  dueDate: string
  lineItems: Omit<InvoiceLineItem, 'id'>[]
  notes?: string
}

export interface InvoiceSearchParams {
  search?: string
  status?: 'pending' | 'paid' | 'overdue' | 'cancelled' | 'all'
  customerId?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  size?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Payment types (enhanced)
export interface Payment {
  id: string
  customerId: string
  serviceId?: string
  invoiceId?: string
  amount: number
  currency: string
  paymentMethod: 'mpesa' | 'cash' | 'bank' | 'card'
  transactionId?: string
  phoneNumber?: string
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded'
  paidAt?: string
  notes?: string
  createdAt: string
  updatedAt: string
  customer?: Customer
  invoice?: Invoice
}

export interface PaymentCreateData {
  customerId: string
  serviceId?: string
  invoiceId?: string
  amount: number
  paymentMethod: 'mpesa' | 'cash' | 'bank' | 'card'
  transactionId?: string
  phoneNumber?: string
  notes?: string
}

export interface PaymentSearchParams {
  search?: string
  status?: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded' | 'all'
  paymentMethod?: 'mpesa' | 'cash' | 'bank' | 'card' | 'all'
  customerId?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  size?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Billing calculation types
export interface BillingCalculation {
  servicePlanId: string
  billingPeriodStart: string
  billingPeriodEnd: string
  fullPeriodDays: number
  actualDays: number
  prorationFactor: number
  baseAmount: number
  proratedAmount: number
  taxAmount?: number
  discountAmount?: number
  totalAmount: number
}

export interface BillingCycle {
  id: string
  name: string
  startDate: string
  endDate: string
  status: 'active' | 'completed' | 'cancelled'
  invoicesGenerated: number
  totalAmount: number
  paidAmount: number
  outstandingAmount: number
  createdAt: string
}

// Financial reporting types
export interface RevenueReport {
  period: string
  totalRevenue: number
  paidAmount: number
  outstandingAmount: number
  overdueAmount: number
  refundAmount: number
  customerCount: number
  averageRevenuePerUser: number
  paymentsByMethod: PaymentMethodSummary[]
  revenueByServicePlan: ServicePlanRevenue[]
}

export interface PaymentMethodSummary {
  method: string
  count: number
  amount: number
  percentage: number
}

export interface ServicePlanRevenue {
  servicePlanId: string
  servicePlanName: string
  customerCount: number
  totalRevenue: number
  percentage: number
}

export interface FinancialSummary {
  totalRevenue: number
  monthlyRevenue: number
  outstandingInvoices: number
  overdueAmount: number
  averagePaymentTime: number
  topPayingCustomers: CustomerRevenue[]
}

export interface CustomerRevenue {
  customerId: string
  customerName: string
  totalRevenue: number
  lastPaymentDate?: string
  outstandingAmount: number
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  timestamp: string
}

export interface PaginatedResponse<T> {
  success: boolean
  data: {
    items: T[]
    pagination: {
      page: number
      size: number
      total: number
      pages: number
    }
  }
  message?: string
  timestamp: string
}

export interface ApiError {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, string[]>
  }
  timestamp: string
}

// Search and filter types
export interface CustomerSearchParams {
  search?: string
  status?: 'active' | 'suspended' | 'all'
  page?: number
  size?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

// Enhanced Statistics types
export interface DashboardStats {
  totalCustomers: number
  activeCustomers: number
  totalRevenue: number
  monthlyRevenue: number
  outstandingInvoices: number
  overdueAmount: number
  totalPayments: number
  averageRevenuePerUser: number
  paymentSuccessRate: number
  topServicePlan?: string
}

export interface BillingStats {
  totalInvoices: number
  paidInvoices: number
  overdueInvoices: number
  totalRevenue: number
  monthlyRecurringRevenue: number
  averageInvoiceAmount: number
  paymentConversionRate: number
  averagePaymentDelay: number
}

// M-Pesa integration types
export interface MpesaPaymentRequest {
  customerId: string
  amount: number
  phoneNumber: string
  accountReference?: string
  transactionDesc?: string
}

export interface MpesaPaymentResponse {
  merchantRequestID: string
  checkoutRequestID: string
  responseCode: string
  responseDescription: string
  customerMessage: string
}

export interface MpesaCallback {
  merchantRequestID: string
  checkoutRequestID: string
  resultCode: number
  resultDesc: string
  amount?: number
  mpesaReceiptNumber?: string
  transactionDate?: string
  phoneNumber?: string
} 