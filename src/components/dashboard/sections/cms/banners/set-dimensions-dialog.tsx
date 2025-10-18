"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useMutation } from "@tanstack/react-query";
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
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { Banner } from "./banners-data-column";

interface SetDimensionsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: Banner | null;
  onSuccess?: () => void;
}

export function SetDimensionsDialog({
  open,
  onOpenChange,
  banner,
  onSuccess,
}: SetDimensionsDialogProps) {
  const [dimension, setDimension] = useState("");

  useEffect(() => {
    if (banner && open) {
      setDimension(banner.dimension?.toString() || "");
    }
  }, [banner, open]);

  const updateMutation = useMutation({
    mutationFn: async (
      data: Array<{ bannerId: number; dimension: number }>,
    ) => {
      const response = await apiClient.put("/cms/set-banner-dimensions", data);

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.[0] || "Failed to update banner dimensions";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Banner dimensions updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update banner dimensions");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!dimension) {
      toast.error("Please provide a dimension value");
      return;
    }

    if (!banner?.id) {
      toast.error("Banner ID is missing");
      return;
    }

    const data = [
      {
        bannerId: banner.id,
        dimension: parseInt(dimension),
        order: banner.order || 0,
      },
    ];

    updateMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Set Banner Dimension</DialogTitle>
            <DialogDescription>
              Configure the dimension value for this banner
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {banner && (
              <div className="relative mb-4 h-32 w-full overflow-hidden rounded-md border">
                <Image
                  src={banner.bannerUrl}
                  alt="Banner preview"
                  fill
                  className="object-cover"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="dimension">Dimension</Label>
              <Select
                value={dimension}
                onValueChange={setDimension}
                disabled={updateMutation.isPending}
              >
                <SelectTrigger className="w-full" id="dimension">
                  <SelectValue placeholder="Select dimension" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-muted-foreground text-xs">
                Set the dimension value for banner display
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Updating..." : "Update Dimensions"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
