// lib/handle-api-error.ts
import axios from "axios";

export interface ApiErrorResponse {
  message: string;
  status: "network_error" | "server_error" | "client_error" | "unknown_error";
  code?: number;
}

export const handleApiError = (error: unknown): ApiErrorResponse => {
  if (axios.isAxiosError(error)) {
    // Network error
    if (!error.response) {
      return {
        message: "Network error. Please check your connection.",
        status: "network_error",
      };
    }

    const { status, data } = error.response;

    // Server error
    if (status >= 500) {
      return {
        message: "Server is currently unavailable. Please try again later.",
        status: "server_error",
        code: status,
      };
    }

    // Client error
    if (status >= 400) {
      // Extract message from various possible formats
      let message = "Request failed. Please check your input.";

      if (data) {
        // Handle messages array (your API pattern)
        if (Array.isArray(data.messages) && data.messages.length > 0) {
          message = data.messages[0];
        }
        // Handle single message
        else if (data.message) {
          message = data.message;
        }
        // Handle string response
        else if (typeof data === "string") {
          message = data;
        }
      }

      return {
        message,
        status: "client_error",
        code: status,
      };
    }
  }

  // Unknown error
  return {
    message: "An unexpected error occurred. Please try again later.",
    status: "unknown_error",
  };
};
