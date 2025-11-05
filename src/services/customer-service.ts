import apiClient, { ApiResponse } from "@/lib/axios";
import { Customer } from "@/types/customer";
import { id } from "date-fns/locale";

export interface CustomerReward {
  id: number;
  brandName: string;
  brandLogo: string;
  status: string;
  rewardTitle: string;
  createdAt: string;
  expiresAt: string;
}

export interface CustomerRewardsResponse {
  data: CustomerReward[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  isLastPage: boolean;
  isFirstPage: boolean;
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  paginated: boolean;
}

export interface CustomerOrderMetrics {
  totalOrders: number;
  totalAmount: number;
}

export interface CustomerOrderMetricsResponse {
  data: CustomerOrderMetrics;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

export interface CustomerRewardMetric {
  brandName: string;
  brandLogo: string;
  currentProgress: string; // e.g., "0/5"
  rewardType: string; // e.g., "discount"
  rewardValue: string; // e.g., "25"
}

export interface CustomerRewardMetricsResponse {
  data: CustomerRewardMetric[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  isLastPage: boolean;
  isFirstPage: boolean;
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  paginated: boolean;
}

export interface CustomerBrandMetric {
  brandName: string;
  brandLogo: string;
  numberOfOrders: number;
  totalSpending: number | null;
}

export interface CustomerBrandMetricsResponse {
  data: CustomerBrandMetric[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  isLastPage: boolean;
  isFirstPage: boolean;
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  paginated: boolean;
}

// Visited Branches
export interface CustomerVisitedBranch {
  brandId: string;
  brandName: string;
  brandLogo: string;
  branchName: string;
  totalVisits: number;
  customerId: string;
  brandBranchId: number;
  customerName: string;
}

export interface CustomerVisitedBranchesResponse {
  data: CustomerVisitedBranch[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  isLastPage: boolean;
  isFirstPage: boolean;
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  paginated: boolean;
}

export interface CustomersApiResponse {
  data: Customer[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  isLastPage: boolean;
  isFirstPage: boolean;
  totalElements: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  paginated: boolean;
}

/**
 * Fetch customer details by full name
 */
export const fetchCustomerByName = async (
  fullName: string,
): Promise<CustomersApiResponse> => {
  const response = await apiClient.get(`/customers/fetch-customers`, {
    params: { search: fullName },
  });
  return response.data;
};

/**
 * Fetch customer details by ID. Uses same endpoint with search param.
 */
export const fetchCustomerById = async (
  customerId: string,
): Promise<CustomersApiResponse> => {
  // Build query string manually to avoid encoding '@' as %40
  const response = await apiClient.get(
    `/customers/fetch-customers?customerId=${customerId}`,
  );
  return response.data;
};

/**
 * Fetch customer rewards
 */
export const fetchCustomerRewards = async (
  customerId: string,
): Promise<CustomerRewardsResponse> => {
  const response = await apiClient.get(
    `/customers/customer-rewards?customerId=${customerId}`,
  );
  return response.data;
};

/**
 * Fetch customer order metrics
 */
export const fetchCustomerOrderMetrics = async (
  customerId: string,
): Promise<CustomerOrderMetricsResponse> => {
  const response = await apiClient.get(
    `/customers/order-metrics?customerId=${customerId}`,
  );
  return response.data;
};

/**
 * Fetch customer brand metrics
 */
export const fetchCustomerBrandMetrics = async (
  customerId: string,
): Promise<CustomerBrandMetricsResponse> => {
  // Build query string manually to avoid encoding '@' as %40
  const response = await apiClient.get(
    `/customers/brands-metrics?customerId=${customerId}`,
  );
  return response.data;
};

/**
 * Fetch customer visited branches
 */
export const fetchCustomerVisitedBranches = async (
  customerId: string,
): Promise<CustomerVisitedBranchesResponse> => {
  const response = await apiClient.get(
    `/customers/visited-branches/${customerId}`,
  );
  return response.data;
};

/**
 * Fetch customer reward metrics (progress toward rewards)
 */
export const fetchCustomerRewardMetrics = async (
  customerId: string,
): Promise<CustomerRewardMetricsResponse> => {
  const response = await apiClient.get(
    `/customers/customer-reward-metrics?customerId=${customerId}`,
  );
  return response.data;
};

/**
 * Edit customer
 */
export interface EditCustomerRequest {
  id: string; // required
  mobileNo?: string;
  emailNo?: string;
  dob?: string;
  status?: number;
  gender?: string;
  nationality?: string;
  fullName?: string;
}

export type EditCustomerApiResponse = ApiResponse<Customer>;

export const editCustomer = async (
  data: EditCustomerRequest,
): Promise<EditCustomerApiResponse> => {
  const response = await apiClient.post<EditCustomerApiResponse>(
    "/customers/edit-customer",
    data,
  );
  return response.data;
};

/**
 * Delete a customer by ID
 */
export const deleteCustomer = async (
  id: string,
): Promise<ApiResponse<null>> => {
  const response = await apiClient.delete<ApiResponse<null>>(
    `/customers/delete-customer`,
    {
      params: { id },
    },
  );
  return response.data;
};

/**
 * Subscribe a customer to an offer
 * Endpoint: PUT /customers/{customerId}/subscribe-to-offer/{offerId}
 */
export type SubscribeToOfferResponse = ApiResponse<null>;

export const subscribeCustomerToOffer = async (
  customerId: string,
  offerId: number | string,
): Promise<SubscribeToOfferResponse> => {
  const url = `/customers/${customerId}/subscribe-to-offer/${offerId}`;
  const response = await apiClient.put<SubscribeToOfferResponse>(url);
  return response.data;
};
