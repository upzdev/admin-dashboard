"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useMutation, useQuery } from "@tanstack/react-query";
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

interface Brand {
  brandId: string;
  brandName: string;
}

interface Offer {
  id: number;
  offerTitle: string;
  brand: string;
  offerType: string;
  expiry: string;
  redemptionCount: number;
  remainingCount: number;
  target: string;
  createdDate: string;
  assignedBranchesCount: number;
}

interface AssignTargetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: Banner | null;
  onSuccess?: () => void;
}

export function AssignTargetDialog({
  open,
  onOpenChange,
  banner,
  onSuccess,
}: AssignTargetDialogProps) {
  const [targetType, setTargetType] = useState<"Brand" | "Offer">("Brand");
  const [targetId, setTargetId] = useState("");

  // Fetch brands
  const { data: brandsData, isPending: isBrandsPending } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await apiClient.get("/brand/list");
      return response.data;
    },
    enabled: open && targetType === "Brand",
  });

  // Fetch offers
  const { data: offersData, isPending: isOffersPending } = useQuery({
    queryKey: ["offers"],
    queryFn: async () => {
      const response = await apiClient.get("/offer/fetchAll");
      return response.data;
    },
    enabled: open && targetType === "Offer",
  });

  const brands: Brand[] = brandsData?.data || [];
  const offers: Offer[] = offersData?.data || [];

  // Only check loading state for the active query
  const isLoadingData =
    (targetType === "Brand" && isBrandsPending) ||
    (targetType === "Offer" && isOffersPending);

  useEffect(() => {
    if (banner && open) {
      // Reset form when dialog opens
    }
  }, [banner, open]);

  // Reset targetId when targetType changes
  useEffect(() => {
    setTargetId("");
  }, [targetType]);

  const updateMutation = useMutation({
    mutationFn: async ({
      bannerId,
      targetId,
    }: {
      bannerId: number;
      targetId: string;
    }) => {
      const response = await apiClient.put(
        `/cms/assign-banner-to-target/${bannerId}/${targetId}`,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.[0] || "Failed to update banner target";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Banner target updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update banner target");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!targetId) {
      toast.error("Please select a target");
      return;
    }

    if (!banner?.id) {
      toast.error("Banner ID is missing");
      return;
    }

    updateMutation.mutate({ bannerId: banner.id, targetId });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Assign Banner Target</DialogTitle>
            <DialogDescription>
              Set where this banner should redirect users when clicked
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
              <Label htmlFor="targetType">Target Type</Label>
              <Select
                value={targetType}
                onValueChange={(value) =>
                  setTargetType(value as "Brand" | "Offer")
                }
                disabled={updateMutation.isPending}
              >
                <SelectTrigger className="w-full" id="targetType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Brand">Brand</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target">
                {targetType === "Brand" ? "Select Brand" : "Select Offer"}
              </Label>
              <Select
                value={targetId}
                onValueChange={setTargetId}
                disabled={updateMutation.isPending || isLoadingData}
              >
                <SelectTrigger className="w-full" id="target">
                  <SelectValue
                    placeholder={
                      isLoadingData
                        ? "Loading..."
                        : `Select ${targetType.toLowerCase()}`
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {targetType === "Brand"
                    ? brands
                        .filter((brand) => brand.brandId)
                        .map((brand, index) => (
                          <SelectItem
                            key={`brand-${brand.brandId}-${index}`}
                            value={brand.brandId}
                          >
                            {brand.brandName}
                          </SelectItem>
                        ))
                    : offers
                        .filter((offer) => offer.id)
                        .map((offer) => (
                          <SelectItem
                            key={`offer-${offer.id}`}
                            value={offer.id.toString()}
                          >
                            {offer.offerTitle} ({offer.brand})
                          </SelectItem>
                        ))}
                </SelectContent>
              </Select>
              <p className="text-muted-foreground text-xs">
                Choose what happens when users click this banner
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
              {updateMutation.isPending ? "Updating..." : "Update Target"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
