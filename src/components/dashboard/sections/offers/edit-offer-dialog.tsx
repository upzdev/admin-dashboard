"use client";

import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandSelector } from "../branches/brand-selector";

import { cn } from "@/lib/utils";
import apiClient from "@/lib/axios";
import { useAuthStore } from "@/store/auth-store";
import { Offer } from "./offers-data-column";
import {
  Branch,
  BranchesApiResponse,
  AssignedBranch,
  AssignedBranchesApiResponse,
} from "@/types/branch";
import { OfferStatusesApiResponse } from "@/types/offer";

interface EditOfferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offer: Offer | null;
  onSuccess?: () => void;
}

interface TargetOption {
  name: string;
  code: number;
}

interface TargetOptionsResponse {
  data: TargetOption[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface OfferType {
  id: number;
  titleEn: string;
  titleAr: string | null;
  emoji: string | null;
  status: boolean;
}

interface OfferTypesResponse {
  data: OfferType[];
  timestamp: string;
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
  paginated: boolean;
}

interface UpdateOfferData {
  offerId: number;
  offerName: string;
  offerDesc: string;
  offerTypeId: number;
  expiry: string;
  target: number;
  status: number;
  voucherCount: number;
  brandId: string;
  branchId: number[];
}

export function EditOfferDialog({
  open,
  onOpenChange,
  offer,
  onSuccess,
}: EditOfferDialogProps) {
  const user = useAuthStore((state) => state.user);

  // Determine if user is super-admin
  const isSuperAdmin = useMemo(() => {
    return user?.roles.some((role) => role === "SUPER-ADMIN") || false;
  }, [user?.roles]);

  // State for selected brand (for super-admin users)
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(null);

  // Form state
  const [offerName, setOfferName] = useState("");
  const [offerDesc, setOfferDesc] = useState("");
  const [offerTypeId, setOfferTypeId] = useState<number | null>(null);
  const [expiry, setExpiry] = useState("");
  const [target, setTarget] = useState<number | null>(null);
  const [status, setStatus] = useState(1);
  const [voucherCount, setVoucherCount] = useState("");
  const [selectedBranches, setSelectedBranches] = useState<number[]>([]);

  // Fetch target options
  const { data: targetOptions, isLoading: isLoadingTargets } = useQuery({
    queryKey: ["target-options"],
    queryFn: async () => {
      const response =
        await apiClient.get<TargetOptionsResponse>("/settings/target");

      if (response.data.hasError) {
        throw new Error(
          response.data.messages?.join(", ") ||
            "Failed to fetch target options",
        );
      }

      return response.data.data;
    },
    enabled: open,
  });

  // Fetch offer types
  const { data: offerTypes, isLoading: isLoadingOfferTypes } = useQuery({
    queryKey: ["offer-types"],
    queryFn: async () => {
      const response =
        await apiClient.get<OfferTypesResponse>("/cms/offer-type");

      if (response.data.hasError) {
        throw new Error(
          response.data.messages?.join(", ") || "Failed to fetch offer types",
        );
      }

      return response.data.data || [];
    },
    enabled: open,
  });

  // Fetch offer statuses
  const { data: offerStatuses, isLoading: isLoadingStatuses } = useQuery({
    queryKey: ["offer-statuses"],
    queryFn: async () => {
      const response = await apiClient.get<OfferStatusesApiResponse>(
        "/settings/offer-statuses",
      );
      return response.data?.data || [];
    },
    enabled: open,
  });

  // Fetch brand information to resolve brandId from brand name (for manager users)
  const { data: brandInfo } = useQuery({
    queryKey: ["brand-info", offer?.brand],
    queryFn: async () => {
      if (!offer?.brand) return null;

      const response = await apiClient.get("/brand/list");
      const brands = response.data?.data || [];

      // Find the brand that matches the offer's brand name
      const matchingBrand = brands.find(
        (brand: { brandName: string; brandId: string }) =>
          brand.brandName === offer.brand,
      );

      return matchingBrand || null;
    },
    enabled: open && !!offer && !isSuperAdmin, // Only fetch for manager users
  });

  // Fetch brand information for super-admin initialization
  const { data: superAdminBrandInfo } = useQuery({
    queryKey: ["super-admin-brand-info", offer?.brand],
    queryFn: async () => {
      if (!offer?.brand) return null;

      const response = await apiClient.get("/brand/list");
      const brands = response.data?.data || [];

      // Find the brand that matches the offer's brand name
      const matchingBrand = brands.find(
        (brand: { brandName: string; brandId: string }) =>
          brand.brandName === offer.brand,
      );

      return matchingBrand || null;
    },
    enabled: open && !!offer && isSuperAdmin, // Only fetch for super-admin users
  });

  // Fetch all branches based on selected brand (for super-admin) or user's brand (for manager)
  const apiUrl = useMemo(() => {
    if (isSuperAdmin) {
      return selectedBrandId ? `/branch/list-branch/${selectedBrandId}` : null;
    }
    return "/branch/list-branch"; // For manager, fetch all branches of their brand
  }, [isSuperAdmin, selectedBrandId]);

  const { data: allBranches, isLoading: isLoadingAllBranches } = useQuery({
    queryKey: ["branches", apiUrl],
    queryFn: async () => {
      if (!apiUrl) return [];
      const response = await apiClient.get<BranchesApiResponse>(apiUrl);
      return response.data.data || [];
    },
    enabled: !!apiUrl,
  });

  // Fetch assigned branches for the offer to pre-select them
  const { data: assignedBranches, isLoading: isLoadingAssignedBranches } =
    useQuery({
      queryKey: ["offer-assigned-branches", offer?.id],
      queryFn: async () => {
        if (!offer) return [];

        const response = await apiClient.get<AssignedBranchesApiResponse>(
          `/offer/assigned-branches?offerId=${offer.id}`,
        );

        if (response.data.hasError) {
          throw new Error(
            response.data.messages?.join(", ") ||
              "Failed to fetch assigned branches",
          );
        }

        return response.data.data;
      },
      enabled: open && !!offer,
    });

  // Initialize form with offer data
  useEffect(() => {
    if (offer && open) {
      setOfferName(offer.offerTitle);
      setOfferDesc(""); // Description not available in current offer interface
      setOfferTypeId(null); // Will need to map from string to ID
      setExpiry(format(parseISO(offer.expiry), "yyyy-MM-dd"));
      setTarget(null); // Will need to map from string to code
      setStatus(offer.status === "Active" ? 1 : 0);
      setVoucherCount(offer.remainingCount.toString());
      setSelectedBranches([]); // Will be populated from assigned branches

      // For super-admin, initialize selectedBrandId to null (will be set when brand info loads)
      if (isSuperAdmin) {
        setSelectedBrandId(null);
      }
    }
  }, [offer, open, isSuperAdmin]);

  // Set selectedBrandId for super-admin when brand info is resolved
  useEffect(() => {
    if (isSuperAdmin && superAdminBrandInfo && offer && open) {
      setSelectedBrandId(superAdminBrandInfo.brandId);
    }
  }, [isSuperAdmin, superAdminBrandInfo, offer, open]);

  // Map offer type string to ID when offer types are loaded
  useEffect(() => {
    if (offer && offerTypes && offerTypes.length > 0) {
      const matchingType = offerTypes.find(
        (type) => type.titleEn.toLowerCase() === offer.offerType.toLowerCase(),
      );
      if (matchingType) {
        setOfferTypeId(matchingType.id);
      }
    }
  }, [offer, offerTypes]);

  // Pre-select assigned branches when data is available
  useEffect(() => {
    if (assignedBranches && allBranches && allBranches.length > 0) {
      // Map assigned branch names to branch IDs
      const assignedBranchIds = assignedBranches
        .map((assignedBranch: AssignedBranch) => {
          const branch = allBranches.find(
            (b: Branch) => b.branchName === assignedBranch.branchName,
          );
          return branch ? branch.branchId : null;
        })
        .filter((id): id is number => id !== null);

      setSelectedBranches(assignedBranchIds);
    }
  }, [assignedBranches, allBranches]);

  // Map target string to code when target options are loaded
  useEffect(() => {
    if (offer && targetOptions && targetOptions.length > 0) {
      const matchingTarget = targetOptions.find(
        (targetOption) =>
          targetOption.name.toLowerCase() === offer.target.toLowerCase(),
      );
      if (matchingTarget) {
        setTarget(matchingTarget.code);
      }
    }
  }, [offer, targetOptions]);

  const updateMutation = useMutation({
    mutationFn: async (data: UpdateOfferData) => {
      const response = await apiClient.put("/offer/edit-offers", data);

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update offer",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Offer updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      const errorMessage = error.message || "Failed to update offer";
      toast.error(errorMessage);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!offer) {
      toast.error("No offer selected");
      return;
    }

    if (!offerName.trim()) {
      toast.error("Please enter an offer name");
      return;
    }

    if (!offerDesc.trim()) {
      toast.error("Please enter an offer description");
      return;
    }

    if (!offerTypeId) {
      toast.error("Please select an offer type");
      return;
    }

    if (!expiry) {
      toast.error("Please select an expiry date");
      return;
    }

    if (!target) {
      toast.error("Please select a target audience");
      return;
    }

    if (!voucherCount || parseInt(voucherCount) < 0) {
      toast.error("Please enter a valid voucher count");
      return;
    }

    // For super-admin, check if we have either selectedBrandId or can resolve from superAdminBrandInfo
    const effectiveBrandId = isSuperAdmin
      ? selectedBrandId || superAdminBrandInfo?.brandId
      : brandInfo?.brandId;

    if (isSuperAdmin && !effectiveBrandId) {
      console.log("DEBUG: Super-admin validation failed");
      console.log("selectedBrandId:", selectedBrandId);
      console.log("superAdminBrandInfo:", superAdminBrandInfo);
      console.log("effectiveBrandId:", effectiveBrandId);
      toast.error("Please select a brand");
      return;
    }

    if (selectedBranches.length === 0) {
      toast.error("Please select at least one branch");
      return;
    }

    // Debug brandId assignment
    console.log("DEBUG: Before brandId assignment");
    console.log("isSuperAdmin:", isSuperAdmin);
    console.log("selectedBrandId:", selectedBrandId);
    console.log("brandInfo:", brandInfo);
    console.log("superAdminBrandInfo:", superAdminBrandInfo);
    console.log("effectiveBrandId:", effectiveBrandId);

    const finalBrandId = isSuperAdmin
      ? String(effectiveBrandId)
      : brandInfo?.brandId
        ? String(brandInfo.brandId)
        : "0";

    console.log("DEBUG: Final brandId:", finalBrandId);

    const data: UpdateOfferData = {
      offerId: offer.id,
      offerName: offerName.trim(),
      offerDesc: offerDesc.trim(),
      offerTypeId,
      expiry,
      target,
      status,
      voucherCount: parseInt(voucherCount),
      brandId: finalBrandId,
      branchId: selectedBranches,
    };

    console.log("DEBUG: Final payload:", data);

    updateMutation.mutate(data);
  };

  const handleBranchToggle = (branchId: number, checked: boolean) => {
    if (checked) {
      setSelectedBranches((prev) => [...prev, branchId]);
    } else {
      setSelectedBranches((prev) => prev.filter((id) => id !== branchId));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[95vh] max-w-[95vw] flex-col overflow-hidden sm:max-w-[800px]">
        <form onSubmit={handleSubmit} className="flex h-full flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="text-lg sm:text-xl">Edit Offer</DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Update the offer information below
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-1 py-4">
            <div className="space-y-6">
              {/* Brand Selector for Super-Admin */}
              {isSuperAdmin && (
                <div className="space-y-2">
                  <BrandSelector
                    selectedBrandId={selectedBrandId}
                    onBrandChange={setSelectedBrandId}
                  />
                </div>
              )}

              {/* Form Fields Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                {/* Offer Name */}
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="offerName" className="text-sm font-medium">
                    Offer Name *
                  </Label>
                  <Input
                    id="offerName"
                    placeholder="Buy 1 Get 1 free"
                    value={offerName}
                    onChange={(e) => setOfferName(e.target.value)}
                    disabled={updateMutation.isPending}
                    required
                    className="h-10"
                  />
                </div>

                {/* Offer Description */}
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="offerDesc" className="text-sm font-medium">
                    Offer Description *
                  </Label>
                  <Textarea
                    id="offerDesc"
                    placeholder="Detailed description of the offer"
                    value={offerDesc}
                    onChange={(e) => setOfferDesc(e.target.value)}
                    disabled={updateMutation.isPending}
                    required
                    className="min-h-[80px] resize-none"
                  />
                </div>

                {/* Offer Type */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Offer Type *</Label>
                  {isLoadingOfferTypes ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Select
                      value={offerTypeId?.toString() || ""}
                      onValueChange={(value) => setOfferTypeId(parseInt(value))}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger className="h-10 w-full">
                        <SelectValue placeholder="Select offer type" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(offerTypes) &&
                          offerTypes.map((type) => (
                            <SelectItem
                              key={type.id}
                              value={type.id.toString()}
                            >
                              {type.emoji && (
                                <span className="mr-2">{type.emoji}</span>
                              )}
                              {type.titleEn}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Expiry Date */}
                <div className="space-y-2">
                  <Label htmlFor="expiry" className="text-sm font-medium">
                    Expiry Date *
                  </Label>
                  <Input
                    id="expiry"
                    type="date"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    disabled={updateMutation.isPending}
                    required
                    className="h-10"
                  />
                </div>

                {/* Target Audience */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Target Audience *
                  </Label>
                  {isLoadingTargets ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Select
                      value={target?.toString() || ""}
                      onValueChange={(value) => setTarget(parseInt(value))}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger className="h-10 w-full">
                        <SelectValue placeholder="Select target audience" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(targetOptions) &&
                          targetOptions.map((option) => (
                            <SelectItem
                              key={option.code}
                              value={option.code.toString()}
                            >
                              {option.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Status */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Status *</Label>
                  {isLoadingStatuses ? (
                    <Skeleton className="h-10 w-full" />
                  ) : (
                    <Select
                      value={status.toString()}
                      onValueChange={(value) => setStatus(parseInt(value))}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger className="h-10 w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(offerStatuses) &&
                          offerStatuses.map((statusItem) =>
                            statusItem?.code !== undefined &&
                            statusItem?.name ? (
                              <SelectItem
                                key={statusItem.code}
                                value={statusItem.code.toString()}
                              >
                                {statusItem.name}
                              </SelectItem>
                            ) : null,
                          )}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Voucher Count */}
                <div className="space-y-2">
                  <Label htmlFor="voucherCount" className="text-sm font-medium">
                    Voucher Count *
                  </Label>
                  <Input
                    id="voucherCount"
                    type="number"
                    min="0"
                    placeholder="100"
                    value={voucherCount}
                    onChange={(e) => setVoucherCount(e.target.value)}
                    disabled={updateMutation.isPending}
                    required
                    className="h-10"
                  />
                </div>
              </div>

              {/* Branch Selection */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">
                  Assigned Branches *
                </Label>
                {isLoadingAllBranches ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ) : (
                  <div className="bg-muted/20 rounded-lg border p-4">
                    <div className="max-h-48 space-y-3 overflow-y-auto">
                      {isSuperAdmin && !selectedBrandId ? (
                        <div className="flex items-center justify-center py-8">
                          <p className="text-muted-foreground text-center text-sm">
                            Please select a brand first to view available
                            branches.
                          </p>
                        </div>
                      ) : Array.isArray(allBranches) &&
                        allBranches.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {allBranches.map((branch: Branch) => (
                            <div
                              key={branch.branchId}
                              className="hover:bg-muted/50 flex items-center space-x-3 rounded-md p-2 transition-colors"
                            >
                              <Checkbox
                                id={`branch-${branch.branchId}`}
                                checked={selectedBranches.includes(
                                  branch.branchId,
                                )}
                                onCheckedChange={(checked) =>
                                  handleBranchToggle(
                                    branch.branchId,
                                    checked as boolean,
                                  )
                                }
                                disabled={updateMutation.isPending}
                                className="flex-shrink-0"
                              />
                              <Label
                                htmlFor={`branch-${branch.branchId}`}
                                className="flex-1 cursor-pointer text-sm leading-5 font-normal"
                              >
                                {branch.branchName}
                              </Label>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-center justify-center py-8">
                          <p className="text-muted-foreground text-center text-sm">
                            No branches available for the selected brand.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
              className="flex-1 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="flex-1 sm:flex-none"
            >
              {updateMutation.isPending ? "Updating..." : "Update Offer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
