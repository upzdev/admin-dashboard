import apiClient from "@/lib/axios";

export type ResetPasswordChannel = "Sms" | "WhatsApp";

export interface ResetPasswordRequest {
  staffId: string;
  channel: ResetPasswordChannel;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

export const resetStaffPassword = async (
  staffId: string,
  channel: ResetPasswordChannel,
): Promise<ResetPasswordResponse> => {
  const response = await apiClient.get(
    `/staff/reset-password/${staffId}?channel=${channel}`,
  );
  return response.data;
};
