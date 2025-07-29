import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CustomerUser {
  id: string
  customerCode: string
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  idNumber: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

interface CustomerAuthState {
  customer: CustomerUser | null
  token: string | null
  isAuthenticated: boolean
  login: (credentials: { customerCode: string; phone: string }) => Promise<void>
  logout: () => void
  updateProfile: (data: Partial<CustomerUser>) => Promise<void>
  addCustomer: (customer: CustomerUser) => void
  getAllCustomers: () => CustomerUser[]
  syncWithPersistentStore: () => void
}

// Helper function to get persistent store data
const getPersistentCustomers = (): CustomerUser[] => {
  try {
    // Import the persistent store to get customer data
    const stored = localStorage.getItem('isp-persistent-data')
    if (stored) {
      const data = JSON.parse(stored)
      return data.state?.customers || []
    }
  } catch (error) {
    console.warn('Failed to get persistent customers:', error)
  }
  
  // Fallback to default customers
  return [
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
}

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set, get) => ({
      customer: null,
      token: null,
      isAuthenticated: false,

      login: async (credentials) => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Get customers from persistent store
        const customers = getPersistentCustomers()
        
        // Find customer by customerCode and phone
        const customer = customers.find(c => 
          c.customerCode === credentials.customerCode && 
          c.phone === credentials.phone &&
          c.isActive
        )

        if (customer) {
          set({
            customer,
            token: `mock-token-${customer.id}`,
            isAuthenticated: true
          })
        } else {
          throw new Error('Invalid customer code or phone number')
        }
      },

      logout: () => {
        set({
          customer: null,
          token: null,
          isAuthenticated: false
        })
      },

      updateProfile: async (data) => {
        const { customer } = get()
        if (!customer) throw new Error('No customer logged in')

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000))

        // Simulate API call to update profile
        const updatedCustomer = { 
          ...customer, 
          ...data, 
          updatedAt: new Date().toISOString() 
        }

        set({ customer: updatedCustomer })
      },

      addCustomer: (_customer) => {
        // Customer will be added to persistent store through API
        // This method is just for compatibility
      },

      getAllCustomers: () => {
        return getPersistentCustomers()
      },

      syncWithPersistentStore: () => {
        // Sync current customer data with persistent store
        const { customer } = get()
        if (customer) {
          const customers = getPersistentCustomers()
          const updatedCustomer = customers.find(c => c.id === customer.id)
          if (updatedCustomer) {
            set({ customer: updatedCustomer })
          }
        }
      }
    }),
    {
      name: 'customer-auth-storage',
      partialize: (state) => ({
        token: state.token,
        customer: state.customer,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
) 