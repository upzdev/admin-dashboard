import { AxiosResponse } from "axios";
import apiClient from "@/lib/axios";
import { ApiResponse } from "@/lib/axios";

export interface WaitlistRequest {
  email: string;
  brandName: string;
  phoneNumber: string;
  name: string;
  businessType: string;
  message?: string;
}

export interface WaitlistResponse {
  id?: string;
  email: string;
  brandName: string;
  phoneNumber: string;
  name: string;
  businessType: string;
  message?: string;
  createdAt?: string;
}

export const getBusinessTypes = async (): Promise<ApiResponse<string[]>> => {
  const response: AxiosResponse<ApiResponse<string[]>> = await apiClient.get(
    "/waitList/business-types",
  );
  return response.data;
};

export const createWaitlistRequest = async (
  data: WaitlistRequest,
): Promise<ApiResponse<WaitlistResponse>> => {
  const response: AxiosResponse<ApiResponse<WaitlistResponse>> =
    await apiClient.post("/v1/waitList/create-request", data);
  return response.data;
};

export const getTopBrandLogos = async (): Promise<ApiResponse<string[]>> => {
  const response: ApiResponse<ApiResponse<string[]>> = await apiClient.get(
    "/cms/logo/recent-joined",
  );
  return response.data;
};
