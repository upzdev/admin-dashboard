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
import apiClient from "@/lib/axios";
import { Staff } from "@/types/staff";
import { Branch, BranchesApiResponse } from "@/types/branch";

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

  // Fetch branches
  const { data: branchesResponse, isLoading: isLoadingBranches } = useQuery({
    queryKey: ["branches"],
    queryFn: async () => {
      const response = await apiClient.get<BranchesApiResponse>("/branch/list-branch");
      return response.data;
    },
    enabled: open,
  });

  const branches = branchesResponse?.data || [];

  // Assign branch mutation
  const assignBranchMutation = useMutation({
    mutationFn: async ({ branchId, staffId }: { branchId: string; staffId: string }) => {
      const response = await apiClient.post(`/staff/assign-to-branch/${branchId}/${staffId}`);
      
      if (response.data?.hasError) {
        throw new Error(response.data.messages?.join(", ") || "Failed to assign staff to branch");
      }
      
      return response.data;
    },
    onSuccess: () => {
      toast.success("Staff assigned to branch successfully!");
      onOpenChange(false);
      setSelectedBranchId("");
      onSuccess?.();
    },
    onError: (error: unknown) => {
      let errorMessage = "Failed to assign staff to branch";
      if (error && typeof error === 'object' && 'response' in error) {
        const response = (error as { response?: { data?: { message?: string } } }).response;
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
      branchId: selectedBranchId,
      staffId: staff.staffId,
    });
  };

  const handleClose = () => {
    onOpenChange(false);
    setSelectedBranchId("");
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Assign to Branch
          </DialogTitle>
          <DialogDescription>
            Assign {staff?.name || staff?.email} to a branch. This will give them access to branch-specific features and data.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="branch">Select Branch</Label>
            {isLoadingBranches ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="ml-2 text-sm text-muted-foreground">Loading branches...</span>
              </div>
            ) : (
              <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((branch) => (
                    <SelectItem key={branch.branchId} value={branch.branchId.toString()}>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div className="flex flex-col">
                          <span className="font-medium">{branch.branchName}</span>
                          <span className="text-xs text-muted-foreground">
                            {branch.branchLocation.area}, {branch.branchLocation.city}
                          </span>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={assignBranchMutation.isPending}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!selectedBranchId || assignBranchMutation.isPending}
          >
            {assignBranchMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Assigning...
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