import apiClient from "@/lib/axios";
import {
  CreateOfferRequest,
  CreateOfferResponse,
  OfferBannerResponse,
  AssignBranchesResponse,
  OfferTypesApiResponse,
} from "@/types/offer";

/**
 * Create a new offer (Step 1)
 */
export const createOffer = async (
  data: CreateOfferRequest,
): Promise<CreateOfferResponse> => {
  try {
    const response = await apiClient.post<CreateOfferResponse>(
      "/offer/add-offers",
      data,
    );
    return response.data;
  } catch (error) {
    console.error("Error creating offer:", error);
    throw error;
  }
};

/**
 * Edit an existing offer (Step 1)
 */
export const editOffer = async (
  data: CreateOfferRequest,
): Promise<CreateOfferResponse> => {
  try {
    const response = await apiClient.post<CreateOfferResponse>(
      "/offer/edit-offer",
      data,
    );
    return response.data;
  } catch (error) {
    console.error("Error editing offer:", error);
    throw error;
  }
};

/**
 * Upload offer banner (Step 2)
 */
export const uploadOfferBanner = async (
  offerId: number,
  banner: File,
): Promise<OfferBannerResponse> => {
  try {
    const formData = new FormData();
    formData.append("banner", banner);

    const response = await apiClient.put<OfferBannerResponse>(
      `/offer/change-offer-banner/${offerId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error("Error uploading offer banner:", error);
    throw error;
  }
};

/**
 * Assign branches to offer (Step 3)
 */
export const assignBranches = async (
  offerId: number,
  branchIds: number[],
): Promise<AssignBranchesResponse> => {
  try {
    const response = await apiClient.post<AssignBranchesResponse>(
      `/offer/assign-branches/${offerId}`,
      branchIds,
    );
    return response.data;
  } catch (error) {
    console.error("Error assigning branches to offer:", error);
    throw error;
  }
};

/**
 * Get offer types for dropdown
 */
export const getOfferTypes = async (): Promise<OfferTypesApiResponse> => {
  try {
    const response = await apiClient.get<OfferTypesApiResponse>("/offer/types");
    return response.data;
  } catch (error) {
    console.error("Error fetching offer types:", error);
    throw error;
  }
};
