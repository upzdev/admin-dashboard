"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { Loader2 } from "lucide-react";

interface ToggleStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: string | null;
  currentStatus?: string;
  onSuccess?: () => void;
}

interface AccountStatus {
  name: string;
  code: number;
}

export function ToggleStatusDialog({
  open,
  onOpenChange,
  brandId,
  currentStatus,
  onSuccess,
}: ToggleStatusDialogProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  // Fetch account statuses
  const { data: statuses, isLoading: isLoadingStatuses } = useQuery({
    queryKey: ["accountStatuses"],
    queryFn: async () => {
      const response = await apiClient.get("/settings/account-statuses");
      return response.data?.data || [];
    },
    enabled: open,
  });

  // Reset selected status when dialog opens or current status changes
  useEffect(() => {
    if (open && currentStatus && statuses) {
      const currentStatusObj = statuses.find(
        (s: AccountStatus) => s.name === currentStatus,
      );
      if (currentStatusObj) {
        setSelectedStatus(String(currentStatusObj.code));
      }
    }
  }, [open, currentStatus, statuses]);

  // Toggle status mutation
  const toggleMutation = useMutation({
    mutationFn: async (statusCode: number) => {
      if (!brandId) {
        throw new Error("Brand ID is required");
      }

      const response = await apiClient.put(
        `/brand/toggle-account-status/${brandId}`,
        null,
        {
          params: {
            status: statusCode,
          },
        },
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update status",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Brand status updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error) => {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to update brand status");
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedStatus) {
      toast.error("Please select a status");
      return;
    }

    toggleMutation.mutate(parseInt(selectedStatus));
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !toggleMutation.isPending) {
      setSelectedStatus("");
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Change Brand Status</DialogTitle>
            <DialogDescription>
              Update the account status for this brand
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {isLoadingStatuses ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={selectedStatus}
                  onValueChange={setSelectedStatus}
                  disabled={toggleMutation.isPending}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses?.map((status: AccountStatus) => (
                      <SelectItem key={status.code} value={String(status.code)}>
                        {status.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={toggleMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={toggleMutation.isPending || isLoadingStatuses}
            >
              {toggleMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Status"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
