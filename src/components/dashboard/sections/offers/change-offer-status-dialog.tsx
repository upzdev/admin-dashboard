"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
import apiClient from "@/lib/axios";
import { OfferStatusesApiResponse } from "@/types/offer";
import { Offer } from "./offers-data-column";

interface ChangeOfferStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  offer: Offer | null;
  onSuccess?: () => void;
}

export function ChangeOfferStatusDialog({
  open,
  onOpenChange,
  offer,
  onSuccess,
}: ChangeOfferStatusDialogProps) {
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const queryClient = useQueryClient();

  // Fetch offer statuses for select options
  const { data: offerStatuses, isLoading: isLoadingStatuses } = useQuery({
    queryKey: ["offer-statuses"],
    queryFn: async () => {
      const response = await apiClient.get<OfferStatusesApiResponse>(
        "/settings/offer-statuses",
      );
      return response.data?.data || [];
    },
    enabled: open, // Only fetch when dialog is open
  });

  // Change status mutation
  const changeStatusMutation = useMutation({
    mutationFn: async ({
      offerId,
      status,
    }: {
      offerId: number;
      status: number;
    }) => {
      const response = await apiClient.put("/offer/change-status", null, {
        params: { offerId, status },
      });

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to change offer status";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers"] });
      toast.success("Offer status changed successfully");
      onOpenChange(false);
      setSelectedStatus("");
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to change offer status");
    },
  });

  const handleSubmit = () => {
    if (!offer || !selectedStatus) return;

    const statusCode = parseInt(selectedStatus);
    if (isNaN(statusCode)) {
      toast.error("Invalid status selected");
      return;
    }

    changeStatusMutation.mutate({
      offerId: offer.id,
      status: statusCode,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setSelectedStatus("");
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Change Offer Status</DialogTitle>
          <DialogDescription>
            Change the status for &ldquo;{offer?.offerTitle}&rdquo;. Select a
            new status from the dropdown below.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="status">Status</Label>
            <Select
              value={selectedStatus}
              onValueChange={setSelectedStatus}
              disabled={isLoadingStatuses || changeStatusMutation.isPending}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a status" />
              </SelectTrigger>
              <SelectContent>
                {Array.isArray(offerStatuses) &&
                  offerStatuses.map((statusItem) =>
                    statusItem?.code !== undefined && statusItem?.name ? (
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
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={changeStatusMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              !selectedStatus ||
              changeStatusMutation.isPending ||
              isLoadingStatuses
            }
          >
            {changeStatusMutation.isPending ? "Changing..." : "Change Status"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
