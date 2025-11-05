"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Staff } from "@/types/staff";
import { Branch } from "@/types/branch";
import {
  getBranchesByBrandId,
  assignStaffToBranch,
} from "@/services/branch-service";

interface AssignBranchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  staff: Staff | null;
  onSuccess?: () => void;
}

export function AssignBranchDialog({
  open,
  onOpenChange,
  staff,
  onSuccess,
}: AssignBranchDialogProps) {
  const [selectedBranchId, setSelectedBranchId] = useState<string>("");
  const queryClient = useQueryClient();

  // Fetch branches based on staff's assigned brand ID
  const { data: branchesResponse, isLoading: isLoadingBranches } = useQuery({
    queryKey: ["branches", staff?.assignedBrandId],
    queryFn: async () => {
      if (!staff?.assignedBrandId) {
        throw new Error(
          "Staff must have an assigned brand ID to fetch branches",
        );
      }
      return await getBranchesByBrandId(staff.assignedBrandId);
    },
    enabled: open && !!staff?.assignedBrandId,
  });

  const branches = branchesResponse?.data || [];

  // Assign branch mutation using the new PUT endpoint
  const assignBranchMutation = useMutation({
    mutationFn: async ({
      branchId,
      staffId,
    }: {
      branchId: number;
      staffId: string;
    }) => {
      return await assignStaffToBranch(branchId, staffId);
    },
    onSuccess: () => {
      toast.success("Staff assigned to branch successfully!");
      onOpenChange(false);
      setSelectedBranchId("");
      onSuccess?.();
    },
    onError: (error: unknown) => {
      let errorMessage = "Failed to assign staff to branch";
      if (error && typeof error === "object" && "response" in error) {
        const response = (
          error as { response?: { data?: { message?: string } } }
        ).response;
        if (response?.data?.message) {
          errorMessage = response.data.message;
        }
      }
      toast.error(errorMessage);
    },
  });

  const handleSubmit = () => {
    if (!selectedBranchId || !staff?.staffId) {
      toast.error("Please select a branch");
      return;
    }

    assignBranchMutation.mutate({
      branchId: parseInt(selectedBranchId),
      staffId: staff.staffId,
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    setSelectedBranchId("");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] sm:w-full sm:max-w-[425px]">
        <DialogHeader className="space-y-2 sm:space-y-3">
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Building2 className="h-4 w-4 sm:h-5 sm:w-5" />
            Assign to Branch
          </DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Assign {staff?.name || staff?.email} to a branch. This will give
            them access to branch-specific features and data.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-3 sm:gap-4 sm:py-4">
          <div className="grid gap-2">
            <Label htmlFor="branch" className="text-sm sm:text-base">
              Select Branch
            </Label>
            {!staff?.assignedBrandId ? (
              <div className="flex items-center justify-center rounded-lg border border-dashed p-4">
                <div className="text-center">
                  <Building2 className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
                  <p className="text-muted-foreground text-sm">
                    This staff member must be assigned to a brand first before
                    selecting a branch.
                  </p>
                </div>
              </div>
            ) : isLoadingBranches ? (
              <div className="flex items-center justify-center p-3 sm:p-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-muted-foreground ml-2 text-xs sm:text-sm">
                  Loading branches...
                </span>
              </div>
            ) : branches.length === 0 ? (
              <div className="flex items-center justify-center rounded-lg border border-dashed p-4">
                <div className="text-center">
                  <MapPin className="text-muted-foreground mx-auto mb-2 h-8 w-8" />
                  <p className="text-muted-foreground text-sm">
                    No branches available for the assigned brand.
                  </p>
                </div>
              </div>
            ) : (
              <Select
                value={selectedBranchId}
                onValueChange={setSelectedBranchId}
              >
                <SelectTrigger className="h-10 w-full text-sm sm:h-11 sm:text-base">
                  <SelectValue placeholder="Choose a branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem
                      key={branch.branchId}
                      value={branch.branchId.toString()}
                    >
                      <div className="flex items-center gap-2">
                        <MapPin className="text-muted-foreground h-3 w-3 sm:h-4 sm:w-4" />
                        <div className="flex flex-col">
                          <span className="text-sm font-medium sm:text-base">
                            {branch.branchName}
                          </span>
                          {/* <span className="text-xs sm:text-sm text-muted-foreground">
                            {branch.branchLocation.area}, {branch.branchLocation.city}
                          </span> */}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <DialogFooter className="flex-col-reverse gap-2 pt-4 sm:flex-row sm:pt-6">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={assignBranchMutation.isPending}
            className="h-10 w-full text-sm sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              !staff?.assignedBrandId ||
              !selectedBranchId ||
              assignBranchMutation.isPending ||
              branches.length === 0
            }
            className="h-10 w-full text-sm sm:w-auto"
          >
            {assignBranchMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-3 w-3 animate-spin sm:h-4 sm:w-4" />
                <span className="text-sm sm:text-base">Assigning...</span>
              </>
            ) : (
              "Assign to Branch"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
