export interface BranchLocation {
  longitude: number;
  latitude: number;
  country: string;
  buildingNo: string;
  street: string;
  area: string;
  city: string;
  extraAddress: string;
}

export interface WorkingPeriod {
  dayOfWeek:
    | "MONDAY"
    | "TUESDAY"
    | "WEDNESDAY"
    | "THURSDAY"
    | "FRIDAY"
    | "SATURDAY"
    | "SUNDAY";
  timeFrom: string;
  timeTo: string;
}

export interface Branch {
  brandId: string;
  brandLogo: string;
  brandName: string;
  branchId: number;
  branchName: string;
  operationalStatus: string;
  status: string;
  branchLocation: BranchLocation;
  workingPeriods: WorkingPeriod[];
}

export interface BranchesApiResponse {
  data: Branch[];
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

// Types for assigned branches API response
export interface AssignedBranch {
  branchName: string;
  status: string;
  operationalStatus: string | null;
}

export interface AssignedBranchesApiResponse {
  data: AssignedBranch[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}
