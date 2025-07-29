import { create } from 'zustand'
import { Customer, CustomerCreateData, CustomerUpdateData, CustomerSearchParams } from '../types'
import { customerAPI } from '../services/api'

interface CustomerState {
  // Data
  customers: Customer[]
  selectedCustomer: Customer | null
  loading: boolean
  error: string | null
  
  // Pagination
  currentPage: number
  pageSize: number
  totalPages: number
  totalCustomers: number
  
  // Search and filters
  searchParams: CustomerSearchParams
  
  // Actions
  fetchCustomers: (params?: CustomerSearchParams) => Promise<void>
  fetchCustomer: (id: string) => Promise<void>
  createCustomer: (data: CustomerCreateData) => Promise<Customer>
  updateCustomer: (id: string, data: CustomerUpdateData) => Promise<Customer>
  deleteCustomer: (id: string) => Promise<void>
  suspendCustomer: (id: string, reason?: string) => Promise<void>
  activateCustomer: (id: string) => Promise<void>
  
  // UI Actions
  setSearchParams: (params: CustomerSearchParams) => void
  setSelectedCustomer: (customer: Customer | null) => void
  clearError: () => void
  setLoading: (loading: boolean) => void
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  // Initial state
  customers: [],
  selectedCustomer: null,
  loading: false,
  error: null,
  
  currentPage: 1,
  pageSize: 20,
  totalPages: 0,
  totalCustomers: 0,
  
  searchParams: {
    page: 1,
    size: 20,
    status: 'all'
  },

  // Actions
  fetchCustomers: async (params) => {
    set({ loading: true, error: null })
    
    try {
      const searchParams = params || get().searchParams
      const response = await customerAPI.getAll(searchParams)
      
      if (response.success) {
        set({
          customers: response.data.items,
          currentPage: response.data.pagination.page,
          pageSize: response.data.pagination.size,
          totalPages: response.data.pagination.pages,
          totalCustomers: response.data.pagination.total,
          searchParams,
          loading: false
        })
      }
    } catch (error: any) {
      set({
        error: error.error?.message || 'Failed to fetch customers',
        loading: false
      })
    }
  },

  fetchCustomer: async (id: string) => {
    set({ loading: true, error: null })
    
    try {
      const response = await customerAPI.getById(id)
      
      if (response.success) {
        set({
          selectedCustomer: response.data,
          loading: false
        })
      }
    } catch (error: any) {
      set({
        error: error.error?.message || 'Failed to fetch customer',
        loading: false
      })
    }
  },

  createCustomer: async (data: CustomerCreateData) => {
    set({ loading: true, error: null })
    
    try {
      const response = await customerAPI.create(data)
      
      if (response.success) {
        // Refresh the customer list
        await get().fetchCustomers()
        set({ loading: false })
        return response.data
      }
      
      throw new Error('Failed to create customer')
    } catch (error: any) {
      set({
        error: error.error?.message || 'Failed to create customer',
        loading: false
      })
      throw error
    }
  },

  updateCustomer: async (id: string, data: CustomerUpdateData) => {
    set({ loading: true, error: null })
    
    try {
      const response = await customerAPI.update(id, data)
      
      if (response.success) {
        // Update the customer in the list
        const customers = get().customers.map(customer =>
          customer.id === id ? response.data : customer
        )
        
        set({
          customers,
          selectedCustomer: response.data,
          loading: false
        })
        
        return response.data
      }
      
      throw new Error('Failed to update customer')
    } catch (error: any) {
      set({
        error: error.error?.message || 'Failed to update customer',
        loading: false
      })
      throw error
    }
  },

  deleteCustomer: async (id: string) => {
    set({ loading: true, error: null })
    
    try {
      await customerAPI.delete(id)
      
      // Remove customer from the list
      const customers = get().customers.filter(customer => customer.id !== id)
      
      set({
        customers,
        selectedCustomer: null,
        loading: false
      })
    } catch (error: any) {
      set({
        error: error.error?.message || 'Failed to delete customer',
        loading: false
      })
    }
  },

  suspendCustomer: async (id: string, reason?: string) => {
    set({ loading: true, error: null })
    
    try {
      const response = await customerAPI.suspend(id, reason)
      
      if (response.success) {
        // Update customer status in the list
        const customers = get().customers.map(customer =>
          customer.id === id ? { ...customer, isActive: false } : customer
        )
        
        set({
          customers,
          loading: false
        })
      }
    } catch (error: any) {
      set({
        error: error.error?.message || 'Failed to suspend customer',
        loading: false
      })
    }
  },

  activateCustomer: async (id: string) => {
    set({ loading: true, error: null })
    
    try {
      const response = await customerAPI.activate(id)
      
      if (response.success) {
        // Update customer status in the list
        const customers = get().customers.map(customer =>
          customer.id === id ? { ...customer, isActive: true } : customer
        )
        
        set({
          customers,
          loading: false
        })
      }
    } catch (error: any) {
      set({
        error: error.error?.message || 'Failed to activate customer',
        loading: false
      })
    }
  },

  // UI Actions
  setSearchParams: (params: CustomerSearchParams) => {
    set({ searchParams: { ...get().searchParams, ...params } })
  },

  setSelectedCustomer: (customer: Customer | null) => {
    set({ selectedCustomer: customer })
  },

  clearError: () => {
    set({ error: null })
  },

  setLoading: (loading: boolean) => {
    set({ loading })
  }
})) 