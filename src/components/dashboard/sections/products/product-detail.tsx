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
import Image from "next/image";
import {
  ArrowLeft,
  Package,
  Tag,
  Layers,
  ListChecks,
  CheckCircle2,
  CircleSlash,
} from "lucide-react";
import { toast } from "sonner";

interface ProductDetails {
  id: number;
  productName: string;
  imageUrl?: string;
  status: string;
  addOnGroupId?: number;
  addOnGroupName?: string;
  menuCategoryId?: number;
  menuCategoryName?: string;
  basePriceDesc?: string;
  basePrice?: number;
  addonCount?: number;
  optionsCount?: number;
}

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

// Supports both legacy nested shape and updated flat shape
// Legacy: { data: { productDetails, addOnOptions: { Addons } } }
// Updated: { data: ProductDetails }
interface LegacyProductData {
  productDetails: ProductDetails;
  addOnOptions?: {
    Addons?: AddonItem[];
    Options?: AddonItem[];
  };
}

type ProductData = ProductDetails | LegacyProductData;

interface ProductAddOnsOptionsResponse {
  data: ProductData;
  success: boolean;
  hasError: boolean;
  messages: string[];
}

// Explicit response shape for add-ons endpoint: /product/product-add-ons-options/{productId}
interface AddOnsOptionsResponse {
  data: {
    Addons?: AddonItem[];
    Options?: AddonItem[];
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

export default function ProductDetail({ productId }: { productId: string }) {
  const router = useRouter();
  const params = useParams();
  const locale = (params.locale as string) || "en";

  const { data, isLoading, isError, refetch } =
    useQuery<ProductAddOnsOptionsResponse>({
      queryKey: ["product-details", productId],
      queryFn: async () => {
        try {
          const res = await apiClient.get(
            `/product/product-details/${productId}`,
          );
          if (res.data?.hasError === true) {
            throw new Error(
              res.data?.messages?.[0] || "Failed to load product",
            );
          }
          return res.data;
        } catch (error) {
          const handled = handleApiError(error);
          toast.error(handled.message);
          throw error;
        }
      },
    });

  const raw: ProductData | undefined = data?.data as ProductData | undefined;

  const isLegacyData = (d: ProductData): d is LegacyProductData => {
    return "productDetails" in d;
  };

  const product: ProductDetails | undefined = raw
    ? isLegacyData(raw)
      ? raw.productDetails
      : raw
    : undefined;

  const addons: AddonItem[] =
    raw && isLegacyData(raw) ? (raw.addOnOptions?.Addons ?? []) : [];

  // New endpoint for add-ons/options by product
  const {
    data: addonsResponse,
    isLoading: addonsLoading,
    isError: addonsError,
  } = useQuery<AddOnsOptionsResponse>({
    queryKey: ["product-add-ons-options", productId],
    queryFn: async () => {
      try {
        const res = await apiClient.get(
          `/product/product-add-ons-options/${productId}`,
        );
        if (res.data?.hasError === true) {
          throw new Error(
            res.data?.messages?.[0] || "Failed to load product add-ons",
          );
        }
        return res.data as AddOnsOptionsResponse;
      } catch (error) {
        const handled = handleApiError(error);
        toast.error(handled.message);
        throw error;
      }
    },
  });

  const endpointAddons: AddonItem[] = addonsResponse?.data?.Addons ?? [];
  const endpointOptions: AddonItem[] = addonsResponse?.data?.Options ?? [];

  const legacyAddons: AddonItem[] =
    raw && isLegacyData(raw) ? (raw.addOnOptions?.Addons ?? []) : [];
  const legacyOptions: AddonItem[] =
    raw && isLegacyData(raw) ? (raw.addOnOptions?.Options ?? []) : [];

  const allAddons: AddonItem[] =
    endpointAddons.length > 0 ? endpointAddons : legacyAddons;
  const allOptions: AddonItem[] =
    endpointOptions.length > 0 ? endpointOptions : legacyOptions;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="py-12 text-center">
        <h2 className="mb-2 text-2xl font-semibold">Product not found</h2>
        <p className="text-muted-foreground mb-4">
          The requested product could not be found.
        </p>
        <Button onClick={() => router.push(`/${locale}/dashboard/products`)}>
          Back to Products
        </Button>
      </div>
    );
  }

  const initials = (product.productName || "-")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/${locale}/dashboard/products`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{product.productName}</h1>
          </div>
        </div>
        <Badge variant={statusBadgeVariant(product.status)}>
          {product.status}
        </Badge>
      </div>

      {/* Product Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" /> Product Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <p className="mb-2 text-sm font-medium">Image</p>
              <div className="relative h-32 w-32 overflow-hidden rounded-lg border">
                {sanitizeUrl(product.imageUrl) ? (
                  <Image
                    src={sanitizeUrl(product.imageUrl) as string}
                    alt={product.productName}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <Avatar className="h-32 w-32">
                    <AvatarFallback className="text-lg">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            </div>

            <div className="space-y-4 md:col-span-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-muted-foreground text-sm">Category</p>
                  <p className="text-base">{product.menuCategoryName || "-"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Add-on Group</p>
                  <p className="text-base">{product.addOnGroupName || "-"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Base Price</p>
                  <p className="text-base">{product.basePriceDesc || "-"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Tag className="text-muted-foreground h-4 w-4" />
                  <span className="text-sm">
                    Add-ons: {product.addonCount ?? 0} · Options:{" "}
                    {product.optionsCount ?? 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add-ons & Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" /> Add-ons & Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          {addonsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : allAddons.length === 0 && allOptions.length === 0 ? (
            <div className="text-muted-foreground">
              No add-ons or options found.
            </div>
          ) : (
            <div className="space-y-6">
              {allAddons.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-medium">Add-ons</p>
                  {allAddons.map((addon) => (
                    <div
                      key={`addon-${addon.id}`}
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
                            {addon.hasPriceImpact &&
                            addon.price !== undefined ? (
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

              {allOptions.length > 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-medium">Options</p>
                  {allOptions.map((option) => (
                    <div
                      key={`option-${option.id}`}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={sanitizeUrl(option.brandLogo) || undefined}
                            alt={option.brandName || option.nameEn}
                          />
                          <AvatarFallback>
                            {(option.nameEn || "-").slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {locale === "ar" && option.nameAr
                                ? option.nameAr
                                : option.nameEn}
                            </span>
                            <Badge variant={statusBadgeVariant(option.status)}>
                              {option.status}
                            </Badge>
                          </div>
                          <div className="text-muted-foreground text-sm">
                            {option.groupName || "-"}
                            {option.hasPriceImpact &&
                            option.price !== undefined ? (
                              <span> · Price impact: {option.price}</span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm">
                        <span className="inline-flex items-center gap-1">
                          <ListChecks className="h-4 w-4" />{" "}
                          {option.productType}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
