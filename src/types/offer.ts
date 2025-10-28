// Offer-related type definitions

export interface OfferStatusItem {
  code: number;
  name: string;
}

export interface OfferStatusesApiResponse {
  data: OfferStatusItem[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

// Individual offer status type
export type OfferStatus = "Active" | "Expired" | "Created" | string;

// API Response Offer Item (from fetchAll endpoint)
export interface ApiOfferItem {
  id: number;
  name: string;
  offerTitle: string;
  brand: string;
  offerType: string;
  expiry: string;
  redemptionCount: number;
  remainingCount: number;
  target: string;
  bannerUrl?: string;
  createdDate: string;
  assignedBranchesCount: number;
  status: string;
}

// Add Offer Types
export interface CreateOfferRequest {
  offerId?: number;
  offerName: string;
  offerDesc: string;
  offerTypeId: number;
  expiry: string;
  target: number;
  status: number;
  voucherCount: number;
  brandId: string;
}

export interface CreateOfferResponse {
  data: {
    offerId: number;
    offerName: string;
    offerDesc: string;
    offerTypeId: number;
    expiry: string;
    target: number;
    status: number;
    voucherCount: number;
    brandId: string;
  };
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export interface OfferBannerRequest {
  banner: File;
}

export interface OfferBannerResponse {
  data: {
    bannerUrl: string;
  };
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export interface AssignBranchesRequest {
  branchIds: number[];
}

export interface AssignBranchesResponse {
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export interface OfferType {
  id: number;
  name: string;
}

export interface OfferTypesApiResponse {
  data: OfferType[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

// Form data for multi-step offer creation
export interface OfferFormData {
  // Step 1: Basic Info
  offerName: string;
  offerDesc: string;
  offerTypeId: number;
  expiry: string;
  target: number;
  status: number;
  voucherCount: number;
  brandId: string;
  
  // Offer ID from API response (needed for subsequent steps)
  offerId?: number;
  
  // Step 2: Banner
  banner?: File;
  
  // Step 3: Branches
  selectedBranchIds: number[];
}

export interface OfferCreationStep {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
}