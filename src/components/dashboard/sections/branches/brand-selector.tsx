"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import apiClient from "@/lib/axios";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Brand {
  brandId: string;
  brandName: string;
  brandLogoUrl: string;
}

interface BrandSelectorProps {
  selectedBrandId: string | null;
  onBrandChange: (brandId: string) => void;
}

export function BrandSelector({
  selectedBrandId,
  onBrandChange,
}: BrandSelectorProps) {
  const { data: brandsData, isPending } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const response = await apiClient.get("/brand/list");
      return response.data;
    },
  });

  const brands: Brand[] = brandsData?.data || [];

  return (
    <div className="space-y-2">
      <Label htmlFor="brand-select">Select Brand</Label>
      <Select
        value={selectedBrandId || undefined}
        onValueChange={onBrandChange}
        disabled={isPending}
      >
        <SelectTrigger id="brand-select" className="w-full">
          <SelectValue
            placeholder={isPending ? "Loading brands..." : "Select a brand"}
          />
        </SelectTrigger>
        <SelectContent>
          {brands.map((brand) => (
            <SelectItem key={brand.brandId} value={brand.brandId}>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage
                    src={brand.brandLogoUrl || undefined}
                    alt={brand.brandName}
                  />
                  <AvatarFallback>
                    {brand.brandName?.slice(0, 2).toUpperCase() || "BR"}
                  </AvatarFallback>
                </Avatar>
                <span>{brand.brandName}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
