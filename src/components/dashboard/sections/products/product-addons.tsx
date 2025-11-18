"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import apiClient from "@/lib/axios";
import { handleApiError } from "@/lib/error-handler";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Layers, ListChecks } from "lucide-react";
import { toast } from "sonner";

interface AddonItem {
  id: number;
  nameEn: string;
  nameAr?: string;
  status: string;
  statusCode?: number;
  brandId?: string;
  brandName?: string;
  brandLogo?: string;
  productType?: string; // "Addons"
  hasPriceImpact?: boolean;
  price?: number;
  type?: string;
  typeCode?: number;
  groupId?: number;
  groupName?: string;
}

interface ProductAddOnsOptionsResponse {
  data: {
    Addons: AddonItem[];
  };
  success: boolean;
  hasError: boolean;
  messages: string[];
}

function sanitizeUrl(url?: string) {
  if (!url) return undefined;
  return url.replace(/`/g, "").trim();
}

function statusBadgeVariant(status: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return "default" as const;
  if (s === "inactive") return "secondary" as const;
  return "outline" as const;
}

export default function ProductAddons({ productId }: { productId: string }) {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";

  const { data, isLoading, isError } = useQuery<ProductAddOnsOptionsResponse>({
    queryKey: ["product-addons", productId],
    queryFn: async () => {
      try {
        const res = await apiClient.get(
          `/product/product-add-ons-options/${productId}`,
        );
        if (res.data?.hasError === true) {
          throw new Error(res.data?.messages?.[0] || "Failed to load add-ons");
        }
        return res.data;
      } catch (error) {
        const handled = handleApiError(error);
        toast.error(handled.message);
        throw error;
      }
    },
  });

  const addons = data?.data?.Addons || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-12 text-center">
        <h2 className="mb-2 text-2xl font-semibold">Unable to load add-ons</h2>
        <p className="text-muted-foreground mb-4">
          Please go back and try again.
        </p>
        <Button
          onClick={() =>
            router.push(`/${locale}/dashboard/products/${productId}`)
          }
        >
          Back to Product
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              router.push(`/${locale}/dashboard/products/${productId}`)
            }
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">Add-ons & Options</h1>
        </div>
        <div className="text-muted-foreground text-sm">
          {addons.length} items
        </div>
      </div>

      {/* Add-ons list */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" /> Add-ons
          </CardTitle>
        </CardHeader>
        <CardContent>
          {addons.length === 0 ? (
            <div className="text-muted-foreground">No add-ons found.</div>
          ) : (
            <div className="space-y-3">
              {addons.map((addon) => (
                <div
                  key={addon.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={sanitizeUrl(addon.brandLogo) || undefined}
                        alt={addon.brandName || addon.nameEn}
                      />
                      <AvatarFallback>
                        {(addon.nameEn || "-").slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {locale === "ar" && addon.nameAr
                            ? addon.nameAr
                            : addon.nameEn}
                        </span>
                        <Badge variant={statusBadgeVariant(addon.status)}>
                          {addon.status}
                        </Badge>
                      </div>
                      <div className="text-muted-foreground text-sm">
                        {addon.groupName || "-"}
                        {addon.hasPriceImpact && addon.price !== undefined ? (
                          <span> · Price impact: {addon.price}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm">
                    <span className="inline-flex items-center gap-1">
                      <ListChecks className="h-4 w-4" /> {addon.productType}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
