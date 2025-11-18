"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { Product } from "./products-columns";

interface ChangeProductStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  queryKeyToInvalidate: string;
}

export function ChangeProductStatusDialog({
  open,
  onOpenChange,
  product,
  queryKeyToInvalidate,
}: ChangeProductStatusDialogProps) {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState<string>("");

  // Fetch product statuses
  const { data: statusesResponse, isLoading: statusesLoading } = useQuery({
    queryKey: ["product-statuses"],
    queryFn: async () => {
      const res = await apiClient.get("/settings/product-statuses");
      return res.data as { data: Array<{ name: string; code: number }> };
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });
  const productStatuses = statusesResponse?.data ?? [];

  // Set initial status when dialog opens
  useEffect(() => {
    if (open && product && productStatuses.length > 0) {
      const current = productStatuses.find(
        (s) => (product.status || "").toLowerCase() === s.name.toLowerCase(),
      );
      setSelectedStatus(current ? String(current.code) : "");
    }
    if (!open) {
      setSelectedStatus("");
    }
  }, [open, product, productStatuses]);

  const changeStatusMutation = useMutation({
    mutationFn: async () => {
      if (!product?.id) throw new Error("Product ID is required");
      if (!selectedStatus) throw new Error("Please select a status");

      const response = await apiClient.put("/product/product-status", null, {
        params: { id: product.id, status: Number(selectedStatus) },
      });

      if (response.data?.hasError === true) {
        throw new Error(
          response.data.messages?.[0] || "Failed to change product status",
        );
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Product status changed successfully");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Failed to change product status";
      toast.error(message);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change Product Status</DialogTitle>
          <DialogDescription>
            Select a new status for the product.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-2">
          <Label>Status</Label>
          <Select
            value={selectedStatus}
            onValueChange={setSelectedStatus}
            disabled={statusesLoading || changeStatusMutation.isPending}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={
                  statusesLoading ? "Loading statuses…" : "Select status"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {productStatuses.map((s) => (
                <SelectItem key={s.code} value={String(s.code)}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={changeStatusMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={() => changeStatusMutation.mutate()}
            disabled={!selectedStatus || changeStatusMutation.isPending}
          >
            {changeStatusMutation.isPending ? "Updating…" : "Update status"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
