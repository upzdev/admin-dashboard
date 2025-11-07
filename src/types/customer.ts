export interface CustomerWalletHistory {
  id: number;
  createdDate: string;
  lastModifiedDate: string;
  totalPointsEarnedLife: number;
  totalPointsRedeemed: number;
  totalWalletAmountIn: number;
  totalWalletAmountOut: number;
}

export interface CustomerWallet {
  id: number;
  createdDate: string;
  lastModifiedDate: string;
  walletId: string;
  walletBalance: number;
  availablePoints: number;
  walletNumber: string;
  walletThemeId: string | null;
  qrCodeLink: string;
  walletHistory: CustomerWalletHistory;
}

export interface Customer {
  id: number;
  customerId: string;
  fullName: string;
  mobileNo: string | null;
  nationality: string | null;
  gender: string | null;
  occupation: string | null;
  pointsBalance: number;
  walletBalance: number;
  status: "Active" | "Inactive" | "Suspended" | "Pending";
  registeredAt: string;
  lastLoginDate: string;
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

export interface SingleCustomerApiResponse {
  data: Customer;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}
