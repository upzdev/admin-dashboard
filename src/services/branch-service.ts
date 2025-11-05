import apiClient from "@/lib/axios";
import { BranchesApiResponse } from "@/types/branch";

/**
 * Fetch branches by brand ID
 */
export const getBranchesByBrandId = async (
  brandId: string,
): Promise<BranchesApiResponse> => {
  try {
    const response = await apiClient.get<BranchesApiResponse>(
      `/branch/list-branch/${brandId}`,
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching branches by brand ID:", error);
    throw error;
  }
};

/**
 * Fetch all branches (fallback for super admin or when no brand filter needed)
 */
export const getAllBranches = async (): Promise<BranchesApiResponse> => {
  try {
    const response = await apiClient.get<BranchesApiResponse>(
      "/branch/list-branch",
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching all branches:", error);
    throw error;
  }
};

/**
 * Assign staff to branch using the new PUT endpoint
 */
export const assignStaffToBranch = async (
  branchId: number,
  staffId: string,
): Promise<{ success: boolean; hasError: boolean; messages?: string[] }> => {
  try {
    const response = await apiClient.put(
      `/staff/assign-to-brand-branch/${branchId}/${staffId}`,
    );

    if (response.data?.hasError) {
      throw new Error(
        response.data.messages?.join(", ") ||
          "Failed to assign staff to branch",
      );
    }

    return response.data;
  } catch (error) {
    console.error("Error assigning staff to branch:", error);
    throw error;
  }
};
