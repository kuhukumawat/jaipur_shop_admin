export interface User {
  _id: string
  name: string
  email: string
  role: string
  address?: Record<string, unknown>
  isActive: boolean
  createdAt: string
}

export interface LoginCredentials {
  email?: string
  password?: string
}

export interface LoginResponse {
  success: boolean
  message: string
  data: {
    user: User
    token: string
  }
}

export interface Product {
  _id: string
  name: string
  description?: string
  price: number
  discountPrice?: number
  stock: number
  minStock?: number
  isActive: boolean
  isFeatured: boolean
  images?: string[]
}

export interface ProductQueryParams {
  page?: number
  limit?: number
  search?: string
}

export interface OrderQueryParams {
  page?: number
  limit?: number
  status?: string
  search?: string
}

export interface StockAdjustmentData {
  productId: string
  quantity: number
  type: 'add' | 'remove' | 'set'
  reason?: string
}

export interface UserQueryParams {
  page?: number
  limit?: number
  search?: string
}
