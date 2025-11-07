"use client";

import { useState, useEffect, useMemo } from "react";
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

interface Segment {
  name: string;
  code: number;
}

interface RedirectType {
  name: string;
  code: number;
}

interface Brand {
  brandId: string;
  brandName: string;
}

interface Offer {
  offerId: string;
  offerTitle: string;
}

interface EditBannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  banner: Banner | null;
  onSuccess?: () => void;
}

export function EditBannerDialog({
  open,
  onOpenChange,
  banner,
  onSuccess,
}: EditBannerDialogProps) {
  const [targetType, setTargetType] = useState<"Brand" | "Offer">("Brand");
  const [targetId, setTargetId] = useState("");
  const [segment, setSegment] = useState<number>(0);
  const [redirectType, setRedirectType] = useState<number>(0);

  // Fetch segments
  const { data: segmentsData } = useQuery({
    queryKey: ["banner-segments"],
    queryFn: async () => {
      const response = await apiClient.get("/settings/banner-display-segments");
      return response.data;
    },
    enabled: open,
  });

  // Fetch redirect types
  const { data: redirectTypesData } = useQuery({
    queryKey: ["banner-redirect-types"],
    queryFn: async () => {
      const response = await apiClient.get("/settings/banner-redirect-types");
      return response.data;
    },
    enabled: open,
  });

  // Fetch brands
  const { data: brandsData } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await apiClient.get("/brand/list");
      return response.data;
    },
    enabled: open && targetType === "Brand",
  });

  // Fetch offers
  const { data: offersData } = useQuery({
    queryKey: ["offers"],
    queryFn: async () => {
      const response = await apiClient.get("/offer/fetchAll");
      return response.data;
    },
    enabled: open && targetType === "Offer",
  });

  const segments: Segment[] = useMemo(
    () => segmentsData?.data || [],
    [segmentsData?.data],
  );
  const redirectTypes: RedirectType[] = useMemo(
    () => redirectTypesData?.data || [],
    [redirectTypesData?.data],
  );
  const brands: Brand[] = brandsData?.data || [];
  const offers: Offer[] = offersData?.data || [];

  // Initialize form when dialog opens
  useEffect(() => {
    if (banner && open) {
      // Set initial values if available from banner
    }
  }, [banner, open]);

  // Set default segment when segments load
  useEffect(() => {
    if (open && segments.length > 0 && segment === 0) {
      setSegment(segments[0].code);
    }
  }, [open, segments, segment]);

  // Set default redirect type when redirect types load
  useEffect(() => {
    if (open && redirectTypes.length > 0 && redirectType === 0) {
      setRedirectType(redirectTypes[0].code);
    }
  }, [open, redirectTypes, redirectType]);

  // Reset targetId when targetType changes
  useEffect(() => {
    setTargetId("");
  }, [targetType]);

  const updateMutation = useMutation({
    mutationFn: async (data: {
      segment: number;
      targetId: string;
      redirectType: number;
    }) => {
      const response = await apiClient.put(
        `/cms/update-banners/${banner?.id}`,
        data,
      );

      if (response.data.hasError) {
        const errorMessage =
          response.data.messages?.[0] || "Failed to update banner";
        throw new Error(errorMessage);
      }

      return response.data;
    },
    onSuccess: () => {
      toast.success("Banner updated successfully");
      onOpenChange(false);
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update banner");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!targetId) {
      toast.error("Please select a target");
      return;
    }

    const data = {
      segment,
      targetId,
      redirectType,
    };

    updateMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Banner</DialogTitle>
            <DialogDescription>
              Update banner settings and configuration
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
              <Label htmlFor="editSegment">Segment</Label>
              <Select
                value={segment.toString()}
                onValueChange={(value) => setSegment(parseInt(value))}
                disabled={updateMutation.isPending}
              >
                <SelectTrigger className="w-full" id="editSegment">
                  <SelectValue placeholder="Select segment" />
                </SelectTrigger>
                <SelectContent>
                  {segments.map((seg) => (
                    <SelectItem key={seg.code} value={seg.code.toString()}>
                      {seg.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editTargetType">Target Type</Label>
              <Select
                value={targetType}
                onValueChange={(value) =>
                  setTargetType(value as "Brand" | "Offer")
                }
                disabled={updateMutation.isPending}
              >
                <SelectTrigger className="w-full" id="editTargetType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Brand">Brand</SelectItem>
                  <SelectItem value="Offer">Offer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editTarget">
                {targetType === "Brand" ? "Select Brand" : "Select Offer"}
              </Label>
              <Select
                value={targetId}
                onValueChange={setTargetId}
                disabled={updateMutation.isPending}
              >
                <SelectTrigger className="w-full" id="editTarget">
                  <SelectValue
                    placeholder={`Select ${targetType.toLowerCase()}`}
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
                        .filter((offer) => offer.offerId)
                        .map((offer, index) => (
                          <SelectItem
                            key={`offer-${offer.offerId}-${index}`}
                            value={offer.offerId}
                          >
                            {offer.offerTitle}
                          </SelectItem>
                        ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editRedirectType">Redirect Type</Label>
              <Select
                value={redirectType.toString()}
                onValueChange={(value) => setRedirectType(parseInt(value))}
                disabled={updateMutation.isPending}
              >
                <SelectTrigger className="w-full" id="editRedirectType">
                  <SelectValue placeholder="Select redirect type" />
                </SelectTrigger>
                <SelectContent>
                  {redirectTypes.map((type) => (
                    <SelectItem key={type.code} value={type.code.toString()}>
                      {type.name}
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
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? "Updating..." : "Update Banner"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
