import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Customer, ServicePlan, Invoice, Payment } from '../types'

interface PersistentDataState {
  // Data
  customers: Customer[]
  servicePlans: ServicePlan[]
  invoices: Invoice[]
  payments: Payment[]
  
  // Counters for ID generation
  customerIdCounter: number
  servicePlanIdCounter: number
  invoiceIdCounter: number
  paymentIdCounter: number
  
  // Actions
  addCustomer: (customer: Customer) => void
  updateCustomer: (id: string, customer: Customer) => void
  deleteCustomer: (id: string) => void
  getCustomer: (id: string) => Customer | undefined
  getAllCustomers: () => Customer[]
  
  addServicePlan: (servicePlan: ServicePlan) => void
  updateServicePlan: (id: string, servicePlan: ServicePlan) => void
  deleteServicePlan: (id: string) => void
  
  addInvoice: (invoice: Invoice) => void
  addPayment: (payment: Payment) => void
  
  getNextCustomerId: () => number
  getNextServicePlanId: () => number
  getNextInvoiceId: () => number
  getNextPaymentId: () => number
  
  // Initialize with default data
  initializeWithDefaults: () => void
  
  // Reset all data
  resetData: () => void
}

// Default customers
const defaultCustomers: Customer[] = [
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
  },
  {
    id: '4',
    customerCode: 'CUST004',
    firstName: 'Sarah',
    lastName: 'Wilson',
    email: 'sarah.wilson@example.com',
    phone: '+254798765432',
    address: '321 Cedar Lane, Nakuru',
    idNumber: '45678901',
    isActive: true,
    createdAt: '2024-01-18T11:45:00Z',
    updatedAt: '2024-01-18T11:45:00Z'
  },
  {
    id: '5',
    customerCode: 'CUST005',
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@example.com',
    phone: '+254787654321',
    address: '654 Birch Street, Eldoret',
    idNumber: '56789012',
    isActive: true,
    createdAt: '2024-01-19T16:30:00Z',
    updatedAt: '2024-01-19T16:30:00Z'
  },
  {
    id: '6',
    customerCode: 'CUST006',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@example.com',
    phone: '+254776543210',
    address: '987 Maple Avenue, Thika',
    idNumber: '67890123',
    isActive: true,
    createdAt: '2024-01-20T13:15:00Z',
    updatedAt: '2024-01-20T13:15:00Z'
  },
  {
    id: '7',
    customerCode: 'CUST007',
    firstName: 'Robert',
    lastName: 'Miller',
    email: 'robert.miller@example.com',
    phone: '+254765432109',
    address: '147 Spruce Road, Machakos',
    idNumber: '78901234',
    isActive: true,
    createdAt: '2024-01-21T08:00:00Z',
    updatedAt: '2024-01-21T08:00:00Z'
  }
]

// Default service plans
const defaultServicePlans: ServicePlan[] = [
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
    name: 'Business Basic',
    description: 'Reliable connectivity for small offices',
    downloadSpeed: 50,
    uploadSpeed: 20,
    dataLimit: 1000,
    price: 8500,
    billingCycle: 'monthly',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  }
]

// Default invoices
const defaultInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'INV-2024-001',
    customerId: '1',
    amount: 4500,
    currency: 'KES',
    status: 'paid',
    dueDate: '2024-01-30T00:00:00Z',
    billingPeriodStart: '2024-01-01T00:00:00Z',
    billingPeriodEnd: '2024-01-31T23:59:59Z',
    lineItems: [],
    subtotal: 4500,
    totalAmount: 4500,
    notes: 'Premium Home Internet Service - January 2024',
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z'
  },
  {
    id: '2',
    invoiceNumber: 'INV-2024-002',
    customerId: '2',
    amount: 2500,
    currency: 'KES',
    status: 'pending',
    dueDate: '2024-02-15T00:00:00Z',
    billingPeriodStart: '2024-02-01T00:00:00Z',
    billingPeriodEnd: '2024-02-29T23:59:59Z',
    lineItems: [],
    subtotal: 2500,
    totalAmount: 2500,
    notes: 'Basic Home Internet Service - February 2024',
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-01T10:00:00Z'
  },
  {
    id: '3',
    invoiceNumber: 'INV-2024-003',
    customerId: '4',
    amount: 8500,
    currency: 'KES',
    status: 'overdue',
    dueDate: '2024-01-15T00:00:00Z',
    billingPeriodStart: '2024-01-01T00:00:00Z',
    billingPeriodEnd: '2024-01-31T23:59:59Z',
    lineItems: [],
    subtotal: 8500,
    totalAmount: 8500,
    notes: 'Business Basic Internet Service - January 2024',
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-01T10:00:00Z'
  }
]

// Default payments
const defaultPayments: Payment[] = [
  {
    id: '1',
    customerId: '1',
    amount: 4500,
    currency: 'KES',
    paymentMethod: 'mpesa',
    transactionId: 'MPX12345678',
    phoneNumber: '+254712345678',
    status: 'completed',
    invoiceId: '1',
    createdAt: '2024-01-15T14:30:00Z',
    updatedAt: '2024-01-15T14:30:00Z'
  },
  {
    id: '2',
    customerId: '2',
    amount: 2500,
    currency: 'KES',
    paymentMethod: 'cash',
    status: 'completed',
    notes: 'Cash payment received at office',
    createdAt: '2024-01-20T12:00:00Z',
    updatedAt: '2024-01-20T12:00:00Z'
  },
  {
    id: '3',
    customerId: '5',
    amount: 4500,
    currency: 'KES',
    paymentMethod: 'bank',
    transactionId: 'BNK98765432',
    status: 'pending',
    notes: 'Bank transfer verification pending',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-02-01T09:00:00Z'
  }
]

export const usePersistentDataStore = create<PersistentDataState>()(
  persist(
    (set, get) => ({
      // Initial state
      customers: [],
      servicePlans: [],
      invoices: [],
      payments: [],
      
      customerIdCounter: 8, // Start from 8 since we have 7 default customers
      servicePlanIdCounter: 4,
      invoiceIdCounter: 1,
      paymentIdCounter: 1,
      
      // Customer actions
      addCustomer: (customer) => {
        set((state) => ({
          customers: [...state.customers, customer]
        }))
      },
      
      updateCustomer: (id, customer) => {
        set((state) => ({
          customers: state.customers.map(c => c.id === id ? customer : c)
        }))
      },
      
      deleteCustomer: (id) => {
        set((state) => ({
          customers: state.customers.filter(c => c.id !== id)
        }))
      },
      
      getCustomer: (id) => {
        const state = get()
        return state.customers.find(c => c.id === id)
      },
      
      getAllCustomers: () => {
        return get().customers
      },
      
      // Service plan actions
      addServicePlan: (servicePlan) => {
        set((state) => ({
          servicePlans: [...state.servicePlans, servicePlan]
        }))
      },
      
      updateServicePlan: (id, servicePlan) => {
        set((state) => ({
          servicePlans: state.servicePlans.map(sp => sp.id === id ? servicePlan : sp)
        }))
      },
      
      deleteServicePlan: (id) => {
        set((state) => ({
          servicePlans: state.servicePlans.filter(sp => sp.id !== id)
        }))
      },
      
      // Invoice and payment actions
      addInvoice: (invoice) => {
        set((state) => ({
          invoices: [...state.invoices, invoice]
        }))
      },
      
      addPayment: (payment) => {
        set((state) => ({
          payments: [...state.payments, payment]
        }))
      },
      
      // ID generators
      getNextCustomerId: () => {
        const state = get()
        const nextId = state.customerIdCounter
        set({ customerIdCounter: nextId + 1 })
        return nextId
      },
      
      getNextServicePlanId: () => {
        const state = get()
        const nextId = state.servicePlanIdCounter
        set({ servicePlanIdCounter: nextId + 1 })
        return nextId
      },
      
      getNextInvoiceId: () => {
        const state = get()
        const nextId = state.invoiceIdCounter
        set({ invoiceIdCounter: nextId + 1 })
        return nextId
      },
      
      getNextPaymentId: () => {
        const state = get()
        const nextId = state.paymentIdCounter
        set({ paymentIdCounter: nextId + 1 })
        return nextId
      },
      
      // Initialize with defaults
      initializeWithDefaults: () => {
        const state = get()
        if (state.customers.length === 0) {
          set({
            customers: defaultCustomers,
            servicePlans: defaultServicePlans,
            invoices: defaultInvoices,
            payments: defaultPayments
          })
        }
      },
      
      // Reset all data
      resetData: () => {
        set({
          customers: defaultCustomers,
          servicePlans: defaultServicePlans,
          invoices: defaultInvoices,
          payments: defaultPayments,
          customerIdCounter: 8,
          servicePlanIdCounter: 4,
          invoiceIdCounter: 1,
          paymentIdCounter: 1
        })
      }
    }),
    {
      name: 'isp-persistent-data',
      // Store everything except sensitive data
      partialize: (state) => ({
        customers: state.customers,
        servicePlans: state.servicePlans,
        invoices: state.invoices,
        payments: state.payments,
        customerIdCounter: state.customerIdCounter,
        servicePlanIdCounter: state.servicePlanIdCounter,
        invoiceIdCounter: state.invoiceIdCounter,
        paymentIdCounter: state.paymentIdCounter
      })
    }
  )
) 