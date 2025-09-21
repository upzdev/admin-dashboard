/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { AxiosError, AxiosInstance } from 'axios'
import { toast } from 'sonner'

// API Response types
export interface ApiResponse<T = any> {
  data: T
  timestamp: string
  success: boolean
  hasError: boolean
  message?: string
  messages?: string[]
  code: number
  isLastPage?: boolean
  isFirstPage?: boolean
  totalElements?: number
  totalPages?: number
  pageNumber?: number
  pageSize?: number
  paginated?: boolean
}

export interface ApiError {
  timestamp: string
  success: false
  hasError: true
  messages: string[]
  code: number
  paginated: boolean
  message?: string 
  data?: any
}

// Create axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_WAITLIST_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // You can add auth tokens here if needed
    // const token = getAuthToken()
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`
    // }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Any status code that lie within the range of 2xx cause this function to trigger
    return response
  },
  (error: AxiosError<ApiError>) => {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    let errorMessage = 'An unexpected error occurred'
    
    if (error.response?.data) {
      // Extract message from messages array (primary pattern)
      if (Array.isArray(error.response.data.messages) && error.response.data.messages.length > 0) {
        errorMessage = error.response.data.messages[0]
      }
      // Fallback to message field if exists
      else if (error.response.data.message) {
        errorMessage = error.response.data.message
      }
    } else if (!error.response) {
      errorMessage = 'Network error. Please check your connection.'
    }
    
    // Handle different error statuses
    if (error.response) {
      const { status } = error.response
      
      switch (status) {
        case 400:
          console.error('Bad Request:', errorMessage)
          break
        case 401:
          console.error('Unauthorized:', errorMessage)
          // Handle unauthorized (redirect to login, etc.)
          break
        case 403:
          console.error('Forbidden:', errorMessage)
          break
        case 404:
          console.error('Not Found:', errorMessage)
          break
        case 409:
          console.error('Conflict:', errorMessage)
          break
        case 422:
          console.error('Validation Error:', errorMessage)
          break
        case 500:
        case 502:
        case 503:
          console.error('Server Error:', errorMessage)
          // Only show toast for actual server errors
          toast.error('Server error. Please try again later.')
          break
        default:
          console.error('Error:', errorMessage)
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.error('Network Error: No response received')
      toast.error('Network error. Please check your connection.')
    }

    return Promise.reject(error)
  }
)

export default axiosInstance