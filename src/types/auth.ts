export interface User {
  id: string;
  email: string;
  name?: string;
  roles: string[];
  moduleAccess: ModuleAccess[];
}

export interface ModuleAccess {
  module: string;
  permissions: PermissionAction[];
}

export type PermissionAction = "READ" | "DELETE" | "CREATE" | "EXPORT" | "EDIT";

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface ApiResponse<T> {
  data: T;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

export interface LoginResponse {
  token: string;
  role: string[];
  moduleAccess: ModuleAccess[];
}

export interface JWTPayload {
  authorities: string[];
  sub: string;
  iat: number;
  exp: number;
}
