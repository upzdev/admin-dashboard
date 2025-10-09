import { apiRequest } from "@/lib/axios";
import { LoginResponse, ApiResponse, ModuleAccess } from "@/types/auth";
import apiClient from "@/lib/axios";

interface LoginCredentials {
  username: string;
  password: string;
}

interface UserProfile {
  id: string;
  email: string;
  name: string;
  roles: string[];
  moduleAccess: ModuleAccess[];
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    return apiRequest(
      apiClient.post<ApiResponse<LoginResponse>>("/auth/login", credentials),
    );
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      // Continue with logout even if API fails
    }
  },

  async getProfile(): Promise<UserProfile | null> {
    try {
      return await apiRequest(
        apiClient.get<ApiResponse<UserProfile>>("/auth/profile"),
      );
    } catch {
      return null;
    }
  },

  async refreshToken(refreshToken: string): Promise<string> {
    const response = await apiRequest(
      apiClient.post<ApiResponse<{ token: string }>>("/auth/refresh", {
        refreshToken,
      }),
    );
    return response.token;
  },
};
