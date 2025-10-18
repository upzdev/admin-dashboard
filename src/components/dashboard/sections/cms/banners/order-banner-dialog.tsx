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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import apiClient from "@/lib/axios";
import { Banner } from "./banners-data-column";

interface OrderBannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: Banner | null;
  onSuccess?: () => void;
}

interface OrderBannerData {
  bannerId: number;
  dimension?: number;
  order: number;
}

export function OrderBannerDialog({
  open,
  onOpenChange,
  banner,
  onSuccess,
}: OrderBannerDialogProps) {
  const [dimension, setDimension] = useState("");
  const [order, setOrder] = useState("");

  useEffect(() => {
    if (banner && open) {
      setDimension(banner.dimension?.toString() || "");
      setOrder(banner.order?.toString() || "");
    }
  }, [banner, open]);

  const updateMutation = useMutation({
    mutationFn: async (data: OrderBannerData[]) => {
      const response = await apiClient.put("/cms/order-banner", data);

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.join(", ") || "Failed to update banner order";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Banner order updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update banner order");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!order) {
      toast.error("Please provide an order value");
      return;
    }

    if (!banner?.id) {
      console.error("Banner object:", banner);
      toast.error("Invalid banner - missing ID");
      return;
    }

    const data: OrderBannerData[] = [
      {
        bannerId: banner.id,
        order: parseInt(order),
        ...(dimension && { dimension: parseInt(dimension) }),
      },
    ];

    console.log("Submitting order data:", data);
    updateMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Order Banner</DialogTitle>
            <DialogDescription>
              Set the display order and optionally the dimension for this banner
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
              <Input
                id="dimension"
                type="number"
                placeholder="25"
                value={dimension}
                onChange={(e) => setDimension(e.target.value)}
                disabled={updateMutation.isPending}
                min="1"
              />
              <p className="text-muted-foreground text-xs">
                Banner dimension value (optional)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="order">Display Order *</Label>
              <Input
                id="order"
                type="number"
                placeholder="0"
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                disabled={updateMutation.isPending}
                min="0"
                required
              />
              <p className="text-muted-foreground text-xs">
                Lower numbers appear first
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
              {updateMutation.isPending ? "Updating..." : "Update Order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
