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
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { MenuCategory } from "./menu-categories-columns";

interface ChangeCategoryStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: MenuCategory | null;
  queryKeyToInvalidate: string;
}

export function ChangeCategoryStatusDialog({
  open,
  onOpenChange,
  category,
  queryKeyToInvalidate,
}: ChangeCategoryStatusDialogProps) {
  const queryClient = useQueryClient();

  // Fetch product statuses
  const {
    data: statusesResponse,
    isLoading: statusesLoading,
    isError: statusesError,
  } = useQuery({
    queryKey: ["product-statuses"],
    queryFn: async () => {
      const res = await apiClient.get("/settings/product-statuses");
      return res.data as { data: Array<{ name: string; code: number }> };
    },
    staleTime: 5 * 60 * 1000,
  });
  const productStatuses = statusesResponse?.data ?? [];

  const [statusCode, setStatusCode] = useState<string | undefined>(undefined);

  // Initialize default selection from category.status when dialog opens or statuses load
  useEffect(() => {
    if (open && category) {
      const match = productStatuses.find(
        (s) => (category.status || "").toLowerCase() === s.name.toLowerCase(),
      );
      setStatusCode(match ? String(match.code) : undefined);
    } else if (!open) {
      setStatusCode(undefined);
    }
  }, [open, category, productStatuses]);

  const statusMutation = useMutation({
    mutationFn: async () => {
      if (!category) throw new Error("No category selected");
      if (!statusCode) throw new Error("Please select a status");
      return apiClient.put(
        `/menu/category-status/${category.id}?status=${Number(statusCode)}`,
      );
    },
    onSuccess: () => {
      toast.success("Status changed");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Failed to change status";
      toast.error(msg);
      console.error(err);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change Category Status</DialogTitle>
          <DialogDescription>
            Select a new status for the category.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Label>Status</Label>
          <Select
            value={statusCode}
            onValueChange={(val) => setStatusCode(val || undefined)}
            disabled={statusesLoading || statusesError}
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
            onClick={() => {
              if (!statusCode) {
                toast.error("Please select a status");
                return;
              }
              statusMutation.mutate();
            }}
          >
            Update status
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
