import { 
  ApiResponse, 
  PaginatedResponse, 
  ApiError,
  Customer, 
  CustomerCreateData, 
  CustomerUpdateData,
  CustomerSearchParams,
  ServicePlan,
  ServicePlanCreateData,
  ServicePlanUpdateData,
  Invoice,
  InvoiceCreateData,
  InvoiceSearchParams,
  Payment,
  PaymentCreateData,
  PaymentSearchParams,
  BillingCalculation,
  RevenueReport,
  BillingStats,
  DashboardStats,
  MpesaPaymentRequest,
  MpesaPaymentResponse
} from '../types'
import { usePersistentDataStore } from '../store/persistentDataStore'
import { useCustomerAuthStore } from '../store/customerAuthStore'
import { useActivityLogStore } from '../store/activityLogStore'

// Base configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || true // Enable mock data by default

// Helper function to get persistent data store outside React component
const getPersistentStore = () => {
  return usePersistentDataStore.getState()
}

// Helper function to get customer auth store outside React component
const getCustomerAuthStore = () => {
  return useCustomerAuthStore.getState()
}

// Initialize persistent store with default data
const initializePersistentData = () => {
  const store = getPersistentStore()
  store.initializeWithDefaults()
}

// Activity log helper
const addActivity = (
  params: {
    action: string
    entityType: string
    entityId?: string | null
    entityName?: string | null
    description: string
    severity?: 'info' | 'warning' | 'error' | 'success'
    metadata?: Record<string, any>
  }
) => {
  try {
    const addLog = useActivityLogStore.getState().addLog
    const customerAuth = getCustomerAuthStore()
    addLog({
      userId: customerAuth.customer?.id || null,
      userName: customerAuth.customer ? `${customerAuth.customer.firstName} ${customerAuth.customer.lastName ?? ''}`.trim() : 'Admin',
      userRole: customerAuth.customer ? 'customer' : 'admin',
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      entityName: params.entityName ?? null,
      description: params.description,
      severity: params.severity || 'info',
      source: 'web',
      metadata: params.metadata
    })
  } catch {}
}

// Mock data for development
const mockCustomers: Customer[] = [
  {
    id: '1',
    customerCode: 'CUST001',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '+254712345678',
    address: '123 Main Street, Nairobi',
    idNumber: '12345678',
    isActive: true,
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    customerCode: 'CUST002',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    phone: '+254723456789',
    address: '456 Oak Avenue, Mombasa',
    idNumber: '23456789',
    isActive: true,
    createdAt: '2024-01-16T14:20:00Z',
    updatedAt: '2024-01-16T14:20:00Z'
  },
  {
    id: '3',
    customerCode: 'CUST003',
    firstName: 'Mike',
    lastName: 'Johnson',
    email: 'mike.johnson@example.com',
    phone: '+254734567890',
    address: '789 Pine Road, Kisumu',
    idNumber: '34567890',
    isActive: false,
    createdAt: '2024-01-17T09:15:00Z',
    updatedAt: '2024-01-17T09:15:00Z'
  }
]

const mockServicePlans: ServicePlan[] = [
  {
    id: '1',
    name: 'Basic Home',
    description: 'Perfect for light browsing and email',
    downloadSpeed: 10,
    uploadSpeed: 5,
    dataLimit: 100,
    price: 2500,
    billingCycle: 'monthly',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '2', 
    name: 'Premium Home',
    description: 'Great for streaming and gaming',
    downloadSpeed: 25,
    uploadSpeed: 10,
    dataLimit: 500,
    price: 4500,
    billingCycle: 'monthly',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: '3',
    name: 'Business Pro',
    description: 'Unlimited data for business users',
    downloadSpeed: 50,
    uploadSpeed: 25,
    dataLimit: undefined,
    price: 8500,
    billingCycle: 'monthly',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
]

const mockInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-001',
    customerId: '1',
    serviceId: '1',
    amount: 2500,
    currency: 'KES',
    dueDate: '2024-02-15T00:00:00Z',
    status: 'paid',
    paymentId: '1',
    billingPeriodStart: '2024-01-15T00:00:00Z',
    billingPeriodEnd: '2024-02-15T00:00:00Z',
    lineItems: [
      {
        id: '1',
        description: 'Basic Home Internet Service',
        quantity: 1,
        unitPrice: 2500,
        amount: 2500,
        servicePlanId: '1',
        billingPeriodStart: '2024-01-15T00:00:00Z',
        billingPeriodEnd: '2024-02-15T00:00:00Z'
      }
    ],
    subtotal: 2500,
    totalAmount: 2500,
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:20:00Z'
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-002',
    customerId: '2',
    serviceId: '2',
    amount: 4500,
    currency: 'KES',
    dueDate: '2024-02-16T00:00:00Z',
    status: 'pending',
    billingPeriodStart: '2024-01-16T00:00:00Z',
    billingPeriodEnd: '2024-02-16T00:00:00Z',
    lineItems: [
      {
        id: '2',
        description: 'Premium Home Internet Service',
        quantity: 1,
        unitPrice: 4500,
        amount: 4500,
        servicePlanId: '2',
        billingPeriodStart: '2024-01-16T00:00:00Z',
        billingPeriodEnd: '2024-02-16T00:00:00Z'
      }
    ],
    subtotal: 4500,
    totalAmount: 4500,
    createdAt: '2024-01-16T14:20:00Z',
    updatedAt: '2024-01-16T14:20:00Z'
  },
  {
    id: '3',
    invoiceNumber: 'INV-2024-003',
    customerId: '3',
    amount: 8500,
    currency: 'KES',
    dueDate: '2024-01-17T00:00:00Z',
    status: 'overdue',
    billingPeriodStart: '2023-12-17T00:00:00Z',
    billingPeriodEnd: '2024-01-17T00:00:00Z',
    lineItems: [
      {
        id: '3',
        description: 'Business Pro Internet Service',
        quantity: 1,
        unitPrice: 8500,
        amount: 8500,
        servicePlanId: '3',
        billingPeriodStart: '2023-12-17T00:00:00Z',
        billingPeriodEnd: '2024-01-17T00:00:00Z'
      }
    ],
    subtotal: 8500,
    totalAmount: 8500,
    createdAt: '2023-12-17T09:15:00Z',
    updatedAt: '2024-01-18T00:00:00Z'
  }
]

const mockPayments: Payment[] = [
  {
    id: '1',
    customerId: '1',
    invoiceId: '1',
    amount: 2500,
    currency: 'KES',
    paymentMethod: 'mpesa',
    transactionId: 'MPX12345678',
    phoneNumber: '+254712345678',
    status: 'completed',
    paidAt: '2024-01-20T14:20:00Z',
    createdAt: '2024-01-20T14:15:00Z',
    updatedAt: '2024-01-20T14:20:00Z'
  },
  {
    id: '2',
    customerId: '2',
    amount: 4500,
    currency: 'KES',
    paymentMethod: 'mpesa',
    transactionId: 'MPX12345679',
    phoneNumber: '+254723456789',
    status: 'pending',
    createdAt: '2024-02-10T10:00:00Z',
    updatedAt: '2024-02-10T10:00:00Z'
  }
]

let mockServicePlanIdCounter = 4
let mockInvoiceIdCounter = 4

// Mock functions
async function mockDelay(ms: number = 800): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function generateInvoiceNumber(): string {
  const year = new Date().getFullYear()
  return `INV-${year}-${String(mockInvoiceIdCounter).padStart(3, '0')}`
}

// Helper function to get auth token
function getAuthToken(): string | null {
  const authData = localStorage.getItem('auth-storage')
  if (authData) {
    try {
      const { state } = JSON.parse(authData)
      return state?.token || null
    } catch (error) {
      console.error('Error parsing auth token:', error)
      return null
    }
  }
  return null
}

// Helper function to handle API errors
function handleApiError(error: any): ApiError {
  return {
    success: false,
    error: {
      code: 'NETWORK_ERROR',
      message: error.message || 'Network error occurred'
    },
    timestamp: new Date().toISOString()
  }
}

// Generic fetch wrapper with fallback to mock data
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
  mockFallback?: () => Promise<T>
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  }

  // Add auth token if available
  const token = getAuthToken()
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    }
  }

  try {
    // If USE_MOCK_DATA is true, skip API call and use mock data
    if (USE_MOCK_DATA && mockFallback) {
      console.log(`🎭 Using mock data for ${endpoint}`)
      return await mockFallback()
    }

    const response = await fetch(url, config)
    
    // Handle 401 Unauthorized
    if (response.status === 401) {
      localStorage.removeItem('auth-storage')
      window.location.href = '/login'
      throw new Error('Unauthorized')
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.warn(`API call failed for ${endpoint}, using mock data fallback:`, error)
    
    // Use mock data as fallback if available
    if (mockFallback) {
      return await mockFallback()
    }
    
    throw handleApiError(error)
  }
}

// API methods with mock fallbacks
async function get<T>(endpoint: string, params?: Record<string, any>, mockFallback?: () => Promise<T>): Promise<T> {
  let url = endpoint
  if (params) {
    const searchParams = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value))
      }
    })
    const queryString = searchParams.toString()
    if (queryString) {
      url += `?${queryString}`
    }
  }
  
  return apiRequest<T>(url, {}, mockFallback)
}

async function post<T>(endpoint: string, data?: any, mockFallback?: () => Promise<T>): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  }, mockFallback)
}

async function put<T>(endpoint: string, data?: any, mockFallback?: () => Promise<T>): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  }, mockFallback)
}

async function del<T>(endpoint: string, mockFallback?: () => Promise<T>): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'DELETE',
  }, mockFallback)
}

// API Service with mock implementations
class ApiService {
  // Authentication APIs
  async login(credentials: { username: string; password: string }) {
    return post<ApiResponse<{ user: any; token: string }>>('/auth/login', credentials)
  }

  async logout() {
    return post<ApiResponse<null>>('/auth/logout')
  }

  async refreshToken() {
    return post<ApiResponse<{ token: string }>>('/auth/refresh')
  }

  // Customer APIs with mock implementations
  async getCustomers(params?: CustomerSearchParams) {
    return get<PaginatedResponse<Customer>>('/customers', params, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      let filteredCustomers = [...store.getAllCustomers()]
      
      // Apply search filter
      if (params?.search) {
        const search = params.search.toLowerCase()
        filteredCustomers = filteredCustomers.filter(customer =>
          customer.firstName.toLowerCase().includes(search) ||
          customer.lastName.toLowerCase().includes(search) ||
          customer.email?.toLowerCase().includes(search) ||
          customer.phone.includes(search) ||
          customer.customerCode.toLowerCase().includes(search)
        )
      }
      
      // Apply status filter
      if (params?.status && params.status !== 'all') {
        filteredCustomers = filteredCustomers.filter(customer =>
          params.status === 'active' ? customer.isActive : !customer.isActive
        )
      }
      
      // Pagination
      const page = params?.page || 1
      const size = params?.size || 20
      const startIndex = (page - 1) * size
      const endIndex = startIndex + size
      const paginatedCustomers = filteredCustomers.slice(startIndex, endIndex)
      
      return {
        success: true,
        data: {
          items: paginatedCustomers,
          pagination: {
            page,
            size,
            total: filteredCustomers.length,
            pages: Math.ceil(filteredCustomers.length / size)
          }
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  async getCustomer(id: string) {
    return get<ApiResponse<Customer>>(`/customers/${id}`, {}, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      const customer = store.getCustomer(id)
      
      if (!customer) {
        throw new Error('Customer not found')
      }
      
      return {
        success: true,
        data: customer,
        timestamp: new Date().toISOString()
      }
    })
  }

  async createCustomer(data: CustomerCreateData) {
    return post<ApiResponse<Customer>>('/customers', data, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      const customerAuthStore = getCustomerAuthStore()
      const customerId = store.getNextCustomerId()
      
      const newCustomer: Customer = {
        id: String(customerId),
        customerCode: `CUST${String(customerId).padStart(3, '0')}`,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || '',
        phone: data.phone,
        address: data.address || '',
        idNumber: data.idNumber || '',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      // Add to persistent store
      store.addCustomer(newCustomer)
      
      // Also add to customer auth store for portal access
      const customerUser = {
        id: newCustomer.id,
        customerCode: newCustomer.customerCode,
        firstName: newCustomer.firstName,
        lastName: newCustomer.lastName,
        email: newCustomer.email || '',
        phone: newCustomer.phone,
        address: newCustomer.address || '',
        idNumber: newCustomer.idNumber || '',
        isActive: newCustomer.isActive,
        createdAt: newCustomer.createdAt,
        updatedAt: newCustomer.updatedAt
      }
      
      // Update customer auth store with new customer
      customerAuthStore.addCustomer?.(customerUser)

      addActivity({
        action: 'customer_created',
        entityType: 'customer',
        entityId: newCustomer.id,
        entityName: `${newCustomer.firstName} ${newCustomer.lastName}`.trim(),
        description: `Created customer ${newCustomer.customerCode}`,
        severity: 'success'
      })
      
      return {
        success: true,
        data: newCustomer,
        timestamp: new Date().toISOString()
      }
    })
  }

  async updateCustomer(id: string, data: CustomerUpdateData) {
    return put<ApiResponse<Customer>>(`/customers/${id}`, data, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      const existingCustomer = store.getCustomer(id)
      
      if (!existingCustomer) {
        throw new Error('Customer not found')
      }
      
      const updatedCustomer: Customer = {
        ...existingCustomer,
        ...data,
        updatedAt: new Date().toISOString()
      }
      
      store.updateCustomer(id, updatedCustomer)

      addActivity({
        action: 'customer_updated',
        entityType: 'customer',
        entityId: id,
        entityName: `${updatedCustomer.firstName} ${updatedCustomer.lastName}`.trim(),
        description: `Updated customer ${updatedCustomer.customerCode}`,
        severity: 'info'
      })
      
      return {
        success: true,
        data: updatedCustomer,
        timestamp: new Date().toISOString()
      }
    })
  }

  async deleteCustomer(id: string) {
    return del<ApiResponse<null>>(`/customers/${id}`, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      const existingCustomer = store.getCustomer(id)
      
      if (!existingCustomer) {
        throw new Error('Customer not found')
      }
      
      store.deleteCustomer(id)

      addActivity({
        action: 'customer_deleted',
        entityType: 'customer',
        entityId: id,
        description: 'Deleted customer',
        severity: 'warning'
      })
      
      return {
        success: true,
        data: null,
        timestamp: new Date().toISOString()
      }
    })
  }

  async suspendCustomer(id: string, reason?: string) {
    return post<ApiResponse<Customer>>(`/customers/${id}/suspend`, { reason }, async () => {
      await mockDelay()
      
      const customerIndex = mockCustomers.findIndex(c => c.id === id)
      if (customerIndex === -1) {
        throw new Error('Customer not found')
      }
      
      mockCustomers[customerIndex].isActive = false
      mockCustomers[customerIndex].updatedAt = new Date().toISOString()
      
      return {
        success: true,
        data: mockCustomers[customerIndex],
        timestamp: new Date().toISOString()
      }
    })
  }

  async activateCustomer(id: string) {
    return post<ApiResponse<Customer>>(`/customers/${id}/activate`, {}, async () => {
      await mockDelay()
      
      const customerIndex = mockCustomers.findIndex(c => c.id === id)
      if (customerIndex === -1) {
        throw new Error('Customer not found')
      }
      
      mockCustomers[customerIndex].isActive = true
      mockCustomers[customerIndex].updatedAt = new Date().toISOString()
      
      return {
        success: true,
        data: mockCustomers[customerIndex],
        timestamp: new Date().toISOString()
      }
    })
  }

  async getCustomerServices(id: string) {
    return get<ApiResponse<any[]>>(`/customers/${id}/services`, {}, async () => {
      await mockDelay()
      return {
        success: true,
        data: [],
        timestamp: new Date().toISOString()
      }
    })
  }

  async getCustomerPayments(id: string) {
    return get<ApiResponse<Payment[]>>(`/customers/${id}/payments`, {}, async () => {
      await mockDelay()
      const customerPayments = mockPayments.filter(p => p.customerId === id)
      return {
        success: true,
        data: customerPayments,
        timestamp: new Date().toISOString()
      }
    })
  }

  // Service Plan APIs with mock implementations
  async getServicePlans() {
    return get<ApiResponse<ServicePlan[]>>('/service-plans', {}, async () => {
      await mockDelay()
      return {
        success: true,
        data: mockServicePlans.filter(plan => plan.isActive),
        timestamp: new Date().toISOString()
      }
    })
  }

  async getServicePlan(id: string) {
    return get<ApiResponse<ServicePlan>>(`/service-plans/${id}`, {}, async () => {
      await mockDelay()
      
      const plan = mockServicePlans.find(p => p.id === id)
      if (!plan) {
        throw new Error('Service plan not found')
      }
      
      return {
        success: true,
        data: plan,
        timestamp: new Date().toISOString()
      }
    })
  }

  async createServicePlan(data: ServicePlanCreateData) {
    return post<ApiResponse<ServicePlan>>('/service-plans', data, async () => {
      await mockDelay()
      
      const newPlan: ServicePlan = {
        id: String(mockServicePlanIdCounter++),
        ...data,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      mockServicePlans.push(newPlan)
      
      return {
        success: true,
        data: newPlan,
        timestamp: new Date().toISOString()
      }
    })
  }

  async updateServicePlan(id: string, data: ServicePlanUpdateData) {
    return put<ApiResponse<ServicePlan>>(`/service-plans/${id}`, data, async () => {
      await mockDelay()
      
      const planIndex = mockServicePlans.findIndex(p => p.id === id)
      if (planIndex === -1) {
        throw new Error('Service plan not found')
      }
      
      const updatedPlan: ServicePlan = {
        ...mockServicePlans[planIndex],
        ...data,
        updatedAt: new Date().toISOString()
      }
      
      mockServicePlans[planIndex] = updatedPlan
      
      return {
        success: true,
        data: updatedPlan,
        timestamp: new Date().toISOString()
      }
    })
  }

  async deleteServicePlan(id: string) {
    return del<ApiResponse<null>>(`/service-plans/${id}`, async () => {
      await mockDelay()
      
      const planIndex = mockServicePlans.findIndex(p => p.id === id)
      if (planIndex === -1) {
        throw new Error('Service plan not found')
      }
      
      mockServicePlans[planIndex].isActive = false
      mockServicePlans[planIndex].updatedAt = new Date().toISOString()
      
      return {
        success: true,
        data: null,
        timestamp: new Date().toISOString()
      }
    })
  }

  // Invoice APIs with mock implementations
  async getInvoices(params?: InvoiceSearchParams) {
    return get<PaginatedResponse<Invoice>>('/invoices', params, async () => {
      await mockDelay()
      
      let filteredInvoices = [...mockInvoices]
      
      // Apply search filter
      if (params?.search) {
        const search = params.search.toLowerCase()
        filteredInvoices = filteredInvoices.filter(invoice =>
          invoice.invoiceNumber.toLowerCase().includes(search) ||
          (invoice.customer && 
            (invoice.customer.firstName.toLowerCase().includes(search) ||
             invoice.customer.lastName.toLowerCase().includes(search)))
        )
      }
      
      // Apply status filter
      if (params?.status && params.status !== 'all') {
        filteredInvoices = filteredInvoices.filter(invoice => invoice.status === params.status)
      }
      
      // Apply customer filter
      if (params?.customerId) {
        filteredInvoices = filteredInvoices.filter(invoice => invoice.customerId === params.customerId)
      }
      
      // Apply date filters
      if (params?.dateFrom) {
        filteredInvoices = filteredInvoices.filter(invoice => 
          new Date(invoice.createdAt) >= new Date(params.dateFrom!)
        )
      }
      if (params?.dateTo) {
        filteredInvoices = filteredInvoices.filter(invoice => 
          new Date(invoice.createdAt) <= new Date(params.dateTo!)
        )
      }
      
      // Add customer data
      const invoicesWithCustomers = filteredInvoices.map(invoice => ({
        ...invoice,
        customer: mockCustomers.find(c => c.id === invoice.customerId)
      }))
      
      // Pagination
      const page = params?.page || 1
      const size = params?.size || 20
      const startIndex = (page - 1) * size
      const endIndex = startIndex + size
      const paginatedInvoices = invoicesWithCustomers.slice(startIndex, endIndex)
      
      return {
        success: true,
        data: {
          items: paginatedInvoices,
          pagination: {
            page,
            size,
            total: invoicesWithCustomers.length,
            pages: Math.ceil(invoicesWithCustomers.length / size)
          }
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  async getInvoice(id: string) {
    return get<ApiResponse<Invoice>>(`/invoices/${id}`, {}, async () => {
      await mockDelay()
      
      const invoice = mockInvoices.find(i => i.id === id)
      if (!invoice) {
        throw new Error('Invoice not found')
      }
      
      const invoiceWithData = {
        ...invoice,
        customer: mockCustomers.find(c => c.id === invoice.customerId),
        payment: invoice.paymentId ? mockPayments.find(p => p.id === invoice.paymentId) : undefined
      }
      
      return {
        success: true,
        data: invoiceWithData,
        timestamp: new Date().toISOString()
      }
    })
  }

  async createInvoice(data: InvoiceCreateData) {
    return post<ApiResponse<Invoice>>('/invoices', data, async () => {
      await mockDelay()
      
      const lineItemsWithIds = data.lineItems.map((item, index) => ({
        ...item,
        id: String(Date.now() + index)
      }))
      
      const subtotal = lineItemsWithIds.reduce((sum, item) => sum + item.amount, 0)
      
      const newInvoice: Invoice = {
        id: String(mockInvoiceIdCounter++),
        invoiceNumber: generateInvoiceNumber(),
        customerId: data.customerId,
        serviceId: data.serviceId,
        amount: subtotal,
        currency: 'KES',
        dueDate: data.dueDate,
        status: 'pending',
        billingPeriodStart: new Date().toISOString(),
        billingPeriodEnd: data.dueDate,
        lineItems: lineItemsWithIds,
        subtotal,
        totalAmount: subtotal,
        notes: data.notes,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      mockInvoices.push(newInvoice)
      
      return {
        success: true,
        data: newInvoice,
        timestamp: new Date().toISOString()
      }
    })
  }

  // Payment APIs with enhanced mock implementations
  async getPayments(params?: PaymentSearchParams) {
    return get<PaginatedResponse<Payment>>('/payments', params, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      let filteredPayments = [...(store.payments || [])]
      
      // Apply search filter
      if (params?.search) {
        const search = params.search.toLowerCase()
        filteredPayments = filteredPayments.filter(payment =>
          payment.transactionId?.toLowerCase().includes(search) ||
          (payment.customer && 
            (payment.customer.firstName.toLowerCase().includes(search) ||
             payment.customer.lastName.toLowerCase().includes(search)))
        )
      }
      
      // Apply status filter
      if (params?.status && params.status !== 'all') {
        filteredPayments = filteredPayments.filter(payment => payment.status === params.status)
      }
      
      // Apply payment method filter
      if (params?.paymentMethod && params.paymentMethod !== 'all') {
        filteredPayments = filteredPayments.filter(payment => payment.paymentMethod === params.paymentMethod)
      }
      
      // Apply customer filter
      if (params?.customerId) {
        filteredPayments = filteredPayments.filter(payment => payment.customerId === params.customerId)
      }
      
      // Add customer data from persistent store
      const customers = store.getAllCustomers()
      const invoices = store.invoices || []
      const paymentsWithCustomers = filteredPayments.map(payment => ({
        ...payment,
        customer: customers.find(c => c.id === payment.customerId),
        invoice: payment.invoiceId ? invoices.find(i => i.id === payment.invoiceId) : undefined
      }))
      
      // Pagination
      const page = params?.page || 1
      const size = params?.size || 20
      const startIndex = (page - 1) * size
      const endIndex = startIndex + size
      const paginatedPayments = paymentsWithCustomers.slice(startIndex, endIndex)
      
      return {
        success: true,
        data: {
          items: paginatedPayments,
          pagination: {
            page,
            size,
            total: paymentsWithCustomers.length,
            pages: Math.ceil(paymentsWithCustomers.length / size)
          }
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  async createPayment(data: PaymentCreateData) {
    return post<ApiResponse<Payment>>('/payments', data, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      const paymentId = store.getNextPaymentId()
      
      // Get customer data from persistent store
      const customer = store.getCustomer(data.customerId)
      
      const newPayment: Payment = {
        id: String(paymentId),
        customerId: data.customerId,
        customer: customer || undefined,
        amount: data.amount,
        currency: 'KES',
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId,
        phoneNumber: data.phoneNumber,
        notes: data.notes,
        status: 'completed', // Mark as completed since it's a manual record
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      store.addPayment(newPayment)
      
      return {
        success: true,
        data: newPayment,
        timestamp: new Date().toISOString()
      }
    })
  }

  async initiateMpesaPayment(data: MpesaPaymentRequest) {
    return post<ApiResponse<MpesaPaymentResponse>>('/payments/mpesa/stk-push', data, async () => {
      await mockDelay()
      
      return {
        success: true,
        data: {
          merchantRequestID: 'MR' + Date.now(),
          checkoutRequestID: 'CK' + Date.now(),
          responseCode: '0',
          responseDescription: 'Success. Request accepted for processing',
          customerMessage: 'Success. Request accepted for processing'
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  // Billing calculation APIs
  async calculateBilling(customerId: string, servicePlanId: string, startDate: string, endDate: string) {
    return post<ApiResponse<BillingCalculation>>('/billing/calculate', {
      customerId,
      servicePlanId,
      startDate,
      endDate
    }, async () => {
      await mockDelay()
      
      const servicePlan = mockServicePlans.find(p => p.id === servicePlanId)
      if (!servicePlan) {
        throw new Error('Service plan not found')
      }
      
      const start = new Date(startDate)
      const end = new Date(endDate)
      const actualDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      
      let fullPeriodDays = 30 // Default for monthly
      if (servicePlan.billingCycle === 'weekly') fullPeriodDays = 7
      if (servicePlan.billingCycle === 'daily') fullPeriodDays = 1
      
      const prorationFactor = actualDays / fullPeriodDays
      const baseAmount = servicePlan.price
      const proratedAmount = baseAmount * prorationFactor
      
      return {
        success: true,
        data: {
          servicePlanId,
          billingPeriodStart: startDate,
          billingPeriodEnd: endDate,
          fullPeriodDays,
          actualDays,
          prorationFactor,
          baseAmount,
          proratedAmount,
          totalAmount: proratedAmount
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  // Dashboard APIs with enhanced billing stats
  async getDashboardStats() {
    return get<ApiResponse<DashboardStats>>('/dashboard/stats', {}, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      const customers = store.getAllCustomers()
      const payments = store.payments || []
      const invoices = store.invoices || []
      
      const totalCustomers = customers.length
      const activeCustomers = customers.filter(c => c.isActive).length
      const totalRevenue = payments
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0)
      const monthlyRevenue = totalRevenue // Simplified for mock
      const outstandingInvoices = invoices.filter(i => i.status === 'pending' || i.status === 'overdue').length
      const overdueAmount = invoices
        .filter(i => i.status === 'overdue')
        .reduce((sum, i) => sum + i.amount, 0)
      
      return {
        success: true,
        data: {
          totalCustomers,
          activeCustomers,
          totalRevenue,
          monthlyRevenue,
          outstandingInvoices,
          overdueAmount,
          totalPayments: payments.filter(p => p.status === 'completed').length,
          averageRevenuePerUser: activeCustomers > 0 ? totalRevenue / activeCustomers : 0,
          paymentSuccessRate: 95.5,
          topServicePlan: 'Premium Home'
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  async getBillingStats() {
    return get<ApiResponse<BillingStats>>('/billing/stats', {}, async () => {
      await mockDelay()
      
      // Initialize persistent data if needed
      initializePersistentData()
      
      const store = getPersistentStore()
      const invoices = store.invoices || []
      
      const totalInvoices = invoices.length
      const paidInvoices = invoices.filter(i => i.status === 'paid').length
      const overdueInvoices = invoices.filter(i => i.status === 'overdue').length
      const totalRevenue = invoices.reduce((sum, i) => sum + i.amount, 0)
      const averageInvoiceAmount = totalInvoices > 0 ? totalRevenue / totalInvoices : 0
      
      return {
        success: true,
        data: {
          totalInvoices,
          paidInvoices,
          overdueInvoices,
          totalRevenue,
          monthlyRecurringRevenue: totalRevenue * 0.7, // Estimated
          averageInvoiceAmount,
          paymentConversionRate: totalInvoices > 0 ? (paidInvoices / totalInvoices) * 100 : 0,
          averagePaymentDelay: 3.5 // days
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  // Financial reporting APIs
  async getRevenueReport(startDate: string, endDate: string) {
    return get<ApiResponse<RevenueReport>>('/reports/revenue', { startDate, endDate }, async () => {
      await mockDelay()
      
      const payments = mockPayments.filter(p => 
        p.status === 'completed' && 
        p.paidAt &&
        new Date(p.paidAt) >= new Date(startDate) &&
        new Date(p.paidAt) <= new Date(endDate)
      )
      
      const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0)
      
      return {
        success: true,
        data: {
          period: `${startDate} to ${endDate}`,
          totalRevenue,
          paidAmount: totalRevenue,
          outstandingAmount: 0,
          overdueAmount: 0,
          refundAmount: 0,
          customerCount: new Set(payments.map(p => p.customerId)).size,
          averageRevenuePerUser: payments.length > 0 ? totalRevenue / payments.length : 0,
          paymentsByMethod: [
            { method: 'M-Pesa', count: payments.filter(p => p.paymentMethod === 'mpesa').length, amount: payments.filter(p => p.paymentMethod === 'mpesa').reduce((sum, p) => sum + p.amount, 0), percentage: 80 },
            { method: 'Cash', count: payments.filter(p => p.paymentMethod === 'cash').length, amount: payments.filter(p => p.paymentMethod === 'cash').reduce((sum, p) => sum + p.amount, 0), percentage: 15 },
            { method: 'Bank', count: payments.filter(p => p.paymentMethod === 'bank').length, amount: payments.filter(p => p.paymentMethod === 'bank').reduce((sum, p) => sum + p.amount, 0), percentage: 5 }
          ],
          revenueByServicePlan: mockServicePlans.map(plan => ({
            servicePlanId: plan.id,
            servicePlanName: plan.name,
            customerCount: 1,
            totalRevenue: plan.price,
            percentage: 33.3
          }))
        },
        timestamp: new Date().toISOString()
      }
    })
  }

  // Health check
  async healthCheck() {
    return get<{ status: string; timestamp: string }>('/health')
  }
}

// Create and export a singleton instance
export const apiService = new ApiService()

// Export individual API modules for easier imports
export const customerAPI = {
  getAll: (params?: CustomerSearchParams) => apiService.getCustomers(params),
  getById: (id: string) => apiService.getCustomer(id),
  create: (data: CustomerCreateData) => apiService.createCustomer(data),
  update: (id: string, data: CustomerUpdateData) => apiService.updateCustomer(id, data),
  delete: (id: string) => apiService.deleteCustomer(id),
  suspend: (id: string, reason?: string) => apiService.suspendCustomer(id, reason),
  activate: (id: string) => apiService.activateCustomer(id),
  getServices: (id: string) => apiService.getCustomerServices(id),
  getPayments: (id: string) => apiService.getCustomerPayments(id)
}

export const servicePlanAPI = {
  getAll: () => apiService.getServicePlans(),
  getById: (id: string) => apiService.getServicePlan(id),
  create: (data: ServicePlanCreateData) => apiService.createServicePlan(data),
  update: (id: string, data: ServicePlanUpdateData) => apiService.updateServicePlan(id, data),
  delete: (id: string) => apiService.deleteServicePlan(id)
}

export const invoiceAPI = {
  getAll: (params?: InvoiceSearchParams) => apiService.getInvoices(params),
  getById: (id: string) => apiService.getInvoice(id),
  create: (data: InvoiceCreateData) => apiService.createInvoice(data)
}

export const paymentAPI = {
  getAll: (params?: PaymentSearchParams) => apiService.getPayments(params),
  create: (data: PaymentCreateData) => apiService.createPayment(data),
  initiateMpesa: (data: MpesaPaymentRequest) => apiService.initiateMpesaPayment(data)
}

export const billingAPI = {
  calculate: (customerId: string, servicePlanId: string, startDate: string, endDate: string) =>
    apiService.calculateBilling(customerId, servicePlanId, startDate, endDate),
  getStats: () => apiService.getBillingStats(),
  getRevenueReport: (startDate: string, endDate: string) => apiService.getRevenueReport(startDate, endDate)
}

export const dashboardAPI = {
  getStats: () => apiService.getDashboardStats()
}

export default apiService 