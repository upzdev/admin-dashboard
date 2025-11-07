/* eslint-disable @typescript-eslint/no-explicit-any */
import { useAuthStore } from "@/store/auth-store";
import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";

// API Response types
export interface ApiResponse<T = any> {
  data: T;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  message?: string;
  messages?: string[];
  code: number;
  isLastPage?: boolean;
  isFirstPage?: boolean;
  totalElements?: number;
  totalPages?: number;
  pageNumber?: number;
  pageSize?: number;
  paginated?: boolean;
}

export interface ApiError {
  timestamp: string;
  success: false;
  hasError: true;
  messages: string[];
  code: number;
  paginated: boolean;
  message?: string;
  data?: any;
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  // timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "69420",
  },
});

// Public endpoints that don't require authentication
const PUBLIC_ENDPOINTS = [
  "/waitList/create-request",
  "/waitList/business-types",
  "/cms/logo/recent-joined",
  "/auth/login",
  "/auth/register",
];

// Request interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Check if the endpoint is public
    const isPublicEndpoint = PUBLIC_ENDPOINTS.some((endpoint) =>
      config.url?.includes(endpoint),
    );

    // Only add Authorization header for non-public endpoints
    if (!isPublicEndpoint) {
      const token =
        useAuthStore.getState().token ||
        localStorage.getItem("upz_access_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
axios.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<any>>) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && originalRequest) {
      // Clear auth and redirect to login
      useAuthStore.getState().logout();
      window.location.href = "/login";
    }

    // Handle API error messages
    if (error.response?.data?.messages?.length) {
      const errorMessage = error.response.data.messages.join(", ");
      error.message = errorMessage;
    }

    return Promise.reject(error);
  },
);

// Generic API handler
export async function apiRequest<T>(
  request: Promise<{ data: ApiResponse<T> }>,
): Promise<T> {
  const response = await request;

  if (!response.data.success) {
    throw new Error(response?.data?.messages?.join(", ") || "Request failed");
  }

  return response.data.data;
}

export default apiClient;
