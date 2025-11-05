export interface Permission {
  id: number;
  permissionName: string;
}

export interface Module {
  id: number;
  moduleName: string;
  permissionResponse: Permission[];
}

export interface Role {
  id: number;
  roleName: string;
  modules: Module[];
}

// API Response interfaces
export interface RolesApiResponse {
  data: Role[];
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

export interface RoleDetailApiResponse {
  data: Role;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

// New interfaces for create role functionality
export interface AppModule {
  id: number;
  moduleName: string;
}

export interface AppModulesApiResponse {
  data: AppModule[];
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

export interface PermissionsApiResponse {
  data: Permission[];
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

// Create role request interfaces
export interface CreateRoleModuleRequest {
  id: number;
  permissions: number[];
}

export interface CreateRoleRequest {
  roleName: string;
  modules: CreateRoleModuleRequest[];
}
