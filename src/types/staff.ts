export interface Staff {
  staffId: string;
  name?: string;
  email: string;
  accountStatus: "Active" | "Pending" | "Inactive" | "Suspended";
  mobile: string;
  joinDate: string;
  assignedBrandId?: string;
  assignedBranchId?: number;
}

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

export interface StaffWithRoles {
  name: string;
  staffId: string;
  email: string;
  accountStatus: "Active" | "Pending" | "Inactive" | "Suspended";
  mobile: string;
  roles: Role[];
}

export interface StaffRolesApiResponse {
  data: StaffWithRoles;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

// Custom role assignment interfaces
export interface CustomRoleModuleRequest {
  id: number;
  permissions: number[];
}

export interface AssignCustomRoleRequest {
  modules: CustomRoleModuleRequest[];
}

// Add Staff interfaces
export interface AddStaffRequest {
  staffName: string;
  email: string;
  mobile: string;
  roles: number[];
}

export interface AddStaffApiResponse {
  data: Staff;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

// Edit Staff interfaces
export interface EditStaffRequest {
  staffName: string;
  email: string;
  mobile: string;
  roles: number[];
}

export interface EditStaffApiResponse {
  data: Staff;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

export interface AssignCustomRoleApiResponse {
  data: null;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

export interface StaffApiResponse {
  data: Staff[];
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

export interface SingleStaffApiResponse {
  data: Staff;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

// Reset Password interfaces
export type ResetPasswordChannel = "Sms" | "WhatsApp";

export interface ResetPasswordRequest {
  staffId: string;
  channel: ResetPasswordChannel;
}

export interface ResetPasswordResponse {
  data: null;
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

export interface StaffActionType {
  type:
    | "edit"
    | "update-status"
    | "assign-brand"
    | "assign-branch"
    | "reset-password"
    | "view";
  label: string;
  icon?: string;
  variant?: "default" | "destructive";
}
