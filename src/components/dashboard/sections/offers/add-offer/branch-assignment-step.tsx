"use client";

import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Building2, CheckCircle2, XCircle } from "lucide-react";
import { OfferFormData } from "@/types/offer";
import { Branch, BranchesApiResponse } from "@/types/branch";
import { Brand } from "@/types/brand";
import { useAuthStore } from "@/store/auth-store";
import apiClient from "@/lib/axios";
import { toast } from "sonner";

interface BranchAssignmentStepProps {
  formData: OfferFormData;
  setFormData: (
    data: OfferFormData | ((prev: OfferFormData) => OfferFormData),
  ) => void;
  isLoading: boolean;
  existingBrandName?: string; // For edit mode - brand name from API response
}

export function BranchAssignmentStep({
  formData,
  setFormData,
  isLoading,
  existingBrandName,
}: BranchAssignmentStepProps) {
  const user = useAuthStore((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectAll, setSelectAll] = useState(false);

  // Determine if user is super-admin
  const isSuperAdmin = useMemo(() => {
    return user?.roles.some((role) => role === "SUPER-ADMIN") || false;
  }, [user?.roles]);

  // For edit mode: fetch brand by name to get brandId
  const { data: brandSearchResponse, isLoading: isLoadingBrandSearch } =
    useQuery({
      queryKey: ["brand-search", existingBrandName],
      queryFn: async () => {
        if (!existingBrandName) return null;
        const response = await apiClient.get("/brand/list");
        const brands = response.data?.data || [];
        return brands.find(
          (brand: Brand) => brand.brandName === existingBrandName,
        );
      },
      enabled: !!existingBrandName && isSuperAdmin,
    });

  // Use brandId from search result or existing formData
  const effectiveBrandId = useMemo(() => {
    if (existingBrandName && brandSearchResponse) {
      return brandSearchResponse.brandId?.toString();
    }
    return formData.brandId;
  }, [existingBrandName, brandSearchResponse, formData.brandId]);

  // Update formData with found brandId
  useEffect(() => {
    if (
      existingBrandName &&
      brandSearchResponse &&
      brandSearchResponse.brandId
    ) {
      setFormData((prev) => ({
        ...prev,
        brandId: brandSearchResponse.brandId.toString(),
      }));
    }
  }, [existingBrandName, brandSearchResponse, setFormData]);

  // Determine API URL based on user role and selected brand
  const apiUrl = useMemo(() => {
    if (isSuperAdmin) {
      return effectiveBrandId
        ? `/branch/list-branch/${effectiveBrandId}`
        : null;
    }
    return "/branch/list-branch"; // For manager, fetch all branches of their brand
  }, [isSuperAdmin, effectiveBrandId]);

  // Fetch branches
  const {
    data: branchesResponse,
    isLoading: isLoadingBranches,
    error: branchesError,
  } = useQuery({
    queryKey: ["branches", apiUrl],
    queryFn: async () => {
      if (!apiUrl) return null;
      const response = await apiClient.get<BranchesApiResponse>(apiUrl);
      return response.data;
    },
    enabled: !!apiUrl,
  });

  const branches = branchesResponse?.data || [];

  // Filter branches based on search term
  const filteredBranches = useMemo(() => {
    if (!searchTerm) return branches;

    return branches.filter(
      (branch) =>
        branch.branchName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        branch.branchLocation.area
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        branch.branchLocation.city
          .toLowerCase()
          .includes(searchTerm.toLowerCase()),
    );
  }, [branches, searchTerm]);

  // Handle individual branch selection
  const handleBranchToggle = (branchId: number, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      selectedBranchIds: checked
        ? [...prev.selectedBranchIds, branchId]
        : prev.selectedBranchIds.filter((id) => id !== branchId),
    }));
  };

  // Handle select all toggle
  const handleSelectAllToggle = (checked: boolean) => {
    setSelectAll(checked);

    if (checked) {
      const allBranchIds = filteredBranches.map((branch) => branch.branchId);
      setFormData((prev) => ({
        ...prev,
        selectedBranchIds: allBranchIds,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        selectedBranchIds: [],
      }));
    }
  };

  // Check if a branch is selected
  const isBranchSelected = (branchId: number) => {
    return formData.selectedBranchIds.includes(branchId);
  };

  // Get status badge for branch
  const getStatusBadge = (branch: Branch) => {
    const isActive =
      branch.status === "ACTIVE" && branch.operationalStatus === "OPERATIONAL";

    return (
      <Badge variant={isActive ? "default" : "secondary"} className="text-xs">
        {isActive ? (
          <>
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Active
          </>
        ) : (
          <>
            <XCircle className="mr-1 h-3 w-3" />
            Inactive
          </>
        )}
      </Badge>
    );
  };

  if (branchesError) {
    return (
      <div className="space-y-6">
        <div className="py-8 text-center">
          <p className="text-destructive">
            Failed to load branches. Please try again.
          </p>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!apiUrl && isSuperAdmin) {
    return (
      <div className="space-y-6">
        <div className="py-8 text-center">
          <Building2 className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
          <p className="text-muted-foreground">
            Please select a brand in the first step to view available branches.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Branch Assignment</Label>
        <p className="text-muted-foreground text-sm">
          Select the branches where this offer will be available. You can search
          by branch name, area, or city.
        </p>
      </div>

      {/* Search and Controls */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
          <Input
            placeholder="Search branches by name, area, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            disabled={isLoading || isLoadingBranches}
          />
        </div>

        {filteredBranches.length > 0 && (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="select-all"
                checked={selectAll}
                onCheckedChange={handleSelectAllToggle}
                disabled={isLoading || isLoadingBranches}
              />
              <Label htmlFor="select-all" className="text-sm font-medium">
                Select All ({filteredBranches.length} branches)
              </Label>
            </div>

            <div className="text-muted-foreground text-sm">
              {formData.selectedBranchIds.length} selected
            </div>
          </div>
        )}
      </div>

      {/* Branches List */}
      <div className="space-y-4">
        {isLoadingBranches ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Skeleton className="h-4 w-4" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredBranches.length === 0 ? (
          <div className="py-8 text-center">
            <Building2 className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
            <p className="text-muted-foreground">
              {searchTerm
                ? "No branches found matching your search."
                : "No branches available."}
            </p>
            {searchTerm && (
              <Button
                variant="outline"
                onClick={() => setSearchTerm("")}
                className="mt-4"
              >
                Clear Search
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredBranches.map((branch) => (
              <Card
                key={branch.branchId}
                className={`cursor-pointer transition-colors ${
                  isBranchSelected(branch.branchId)
                    ? "ring-primary bg-primary/5 ring-2"
                    : "hover:bg-muted/50"
                }`}
                onClick={() =>
                  handleBranchToggle(
                    branch.branchId,
                    !isBranchSelected(branch.branchId),
                  )
                }
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      checked={isBranchSelected(branch.branchId)}
                      onCheckedChange={(checked) =>
                        handleBranchToggle(branch.branchId, checked as boolean)
                      }
                      disabled={isLoading}
                      onClick={(e) => e.stopPropagation()}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center justify-between">
                        <h4 className="truncate font-medium">
                          {branch.branchName}
                        </h4>
                        {getStatusBadge(branch)}
                      </div>

                      <div className="text-muted-foreground flex items-center text-sm">
                        <MapPin className="mr-1 h-3 w-3 flex-shrink-0" />
                        <span className="truncate">
                          {branch.branchLocation.area},{" "}
                          {branch.branchLocation.city}
                        </span>
                      </div>

                      {branch.branchLocation.street && (
                        <p className="text-muted-foreground mt-1 truncate text-xs">
                          {branch.branchLocation.buildingNo}{" "}
                          {branch.branchLocation.street}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Summary */}
      {formData.selectedBranchIds.length > 0 && (
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Selected Branches</p>
                <p className="text-muted-foreground text-sm">
                  {formData.selectedBranchIds.length} branch
                  {formData.selectedBranchIds.length !== 1 ? "es" : ""} selected
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setFormData((prev) => ({ ...prev, selectedBranchIds: [] }))
                }
                disabled={isLoading}
              >
                Clear All
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Note */}
      <div className="text-muted-foreground bg-muted/50 rounded-lg p-4 text-sm">
        <p className="mb-1 font-medium">Note:</p>
        <p>
          You can assign branches to your offer now or skip this step and assign
          them later. Only active branches will be able to redeem the offer
          vouchers.
        </p>
      </div>
    </div>
  );
}
