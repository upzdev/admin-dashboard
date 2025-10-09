// Brand-related type definitions based on API response structure

export interface ContactInfo {
  contactName?: string;
  contactMobile?: string;
  country?: string;
  contactEmail?: string;
  brandId: string;
}

export interface Category {
  id: number;
  categoryName: string;
  isActive: boolean;
}

export interface SubCategory {
  id: number;
  nameAr: string;
  nameEn: string;
  categoryId: number;
}

export interface Brand {
  brandName: string;
  brandId: string;
  brandLogoUrl: string | null;
  accountStatus: "Active" | "Pending" | string; // Can be made more strict if needed
  contactInfo: ContactInfo;
  category: Category;
  subCategories: SubCategory[];
}

// API Response wrapper
export interface BrandsResponse {
  data: Brand[];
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

// For creating/updating brands
export interface CreateBrandDTO {
  brandName: string;
  brandLogoUrl?: string;
  accountStatus?: string;
  contactInfo: Partial<ContactInfo>;
  categoryId: number;
  subCategoryIds: number[];
}

export interface UpdateBrandDTO extends Partial<CreateBrandDTO> {
  brandId: string;
}
