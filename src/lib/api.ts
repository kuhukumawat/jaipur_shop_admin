import axios from 'axios'
import {
  LoginCredentials,
  ProductQueryParams,
  OrderQueryParams,
  StockAdjustmentData,
  UserQueryParams
} from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

const api = axios.create({ baseURL: API_URL, timeout: 15000 })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin-token')
      localStorage.removeItem('admin-user')
      window.location.href = '/login'
    }
    return Promise.reject(new Error(error.response?.data?.message || error.message || 'Something went wrong'))
  }
)

export const authAPI = {
  login: (data: LoginCredentials) => api.post('/auth/admin/login', data),
  getMe: () => api.get('/auth/me'),
}

export const productAPI = {
  getAll: (params?: ProductQueryParams) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: FormData) => api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id: string, data: FormData) => api.put(`/products/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id: string) => api.delete(`/products/${id}`),
}

export const orderAPI = {
  getAll: (params?: OrderQueryParams) => api.get('/orders/admin/all', { params }),
  getStats: () => api.get('/orders/admin/stats'),
  getById: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, status: string) => api.put(`/orders/${id}/status`, { status }),
  updatePayment: (id: string, paymentStatus: string) => api.put(`/orders/${id}/payment`, { paymentStatus }),
}

export const inventoryAPI = {
  getOverview: () => api.get('/inventory'),
  getLowStock: () => api.get('/inventory/low-stock'),
  getTransactions: (params?: { limit?: number }) => api.get('/inventory/transactions', { params }),
  adjustStock: (data: StockAdjustmentData) => api.post('/inventory/adjust', data),
}

export const reportAPI = {
  downloadInventoryExcel: () => api.get('/reports/inventory/excel', { responseType: 'blob' }),
  downloadOrdersExcel: (params?: { from?: string; to?: string }) => api.get('/reports/orders/excel', { params, responseType: 'blob' }),
}

export const categoryAPI = {
  getAll: () => api.get('/categories'),
  create: (title: string) => api.post('/categories', { title }),
  update: (id: string, title: string) => api.put(`/categories/${id}`, { title }),
  delete: (id: string) => api.delete(`/categories/${id}`),
}

export const userAPI = {
  getAll: (params?: UserQueryParams) => api.get('/users', { params }),
  updateRole: (id: string, role: string) => api.put(`/users/${id}/role`, { role }),
  updateStatus: (id: string, isActive: boolean) => api.put(`/users/${id}/status`, { isActive }),
  delete: (id: string) => api.delete(`/users/${id}`),
}

export const invoiceAPI = {
  previewUrl: (orderId: string) => `${API_URL}/invoices/${orderId}/preview`,
}

export default api
