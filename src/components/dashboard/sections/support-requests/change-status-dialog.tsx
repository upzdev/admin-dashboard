import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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

interface ChangeStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: number | null;
  currentStatus: string;
  onSuccess?: () => void;
}

interface StatusOption {
  name: string;
  code: number;
}

interface StatusesResponse {
  data: StatusOption[];
  success: boolean;
  hasError: boolean;
  messages: string[];
  code: number;
}

export function ChangeStatusDialog({
  open,
  onOpenChange,
  requestId,
  currentStatus,
  onSuccess,
}: ChangeStatusDialogProps) {
  const [selectedStatus, setSelectedStatus] = useState<number>(0);

  // Fetch status options
  const { data: statusesData } = useQuery({
    queryKey: ["support-request-statuses"],
    queryFn: async () => {
      const response = await apiClient.get<StatusesResponse>(
        "/settings/support-request-statuses",
      );
      return response.data;
    },
    enabled: open,
  });

  // Set initial status when data loads
  useEffect(() => {
    if (statusesData?.data && currentStatus) {
      const currentStatusOption = statusesData.data.find(
        (s) => s.name === currentStatus,
      );
      if (currentStatusOption) {
        setSelectedStatus(currentStatusOption.code);
      }
    }
  }, [statusesData, currentStatus]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (status: number) => {
      if (!requestId) return;
      const response = await apiClient.put(
        `/v1/support-request/change-status`,
        null,
        { params: { requestId, status } },
      );

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to update status",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Status updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: () => {
      toast.error("Failed to update status");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedStatus === 0) {
      toast.error("Please select a status");
      return;
    }

    updateMutation.mutate(selectedStatus);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen && !updateMutation.isPending) {
      setSelectedStatus(0);
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Change Status</DialogTitle>
            <DialogDescription>
              Update the status of this support request
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={selectedStatus.toString()}
                onValueChange={(value) => setSelectedStatus(parseInt(value))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent>
                  {statusesData?.data?.map((status) => (
                    <SelectItem
                      key={status.code}
                      value={status.code.toString()}
                    >
                      {status.name.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Updating..." : "Update Status"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
