"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import type { MenuCategory } from "@/components/dashboard/sections/menu/categories/menu-categories-columns";
import type { AddOnGroup } from "@/components/dashboard/sections/menu/addons/add-on-groups-columns";
import { Upload, X, Loader2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Product } from "./products-columns";

interface EditProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: string | null;
  product: Product;
  queryKeyToInvalidate: string;
}

export function EditProductDialog({
  open,
  onOpenChange,
  brandId,
  product,
  queryKeyToInvalidate,
}: EditProductDialogProps) {
  const queryClient = useQueryClient();

  const [productName, setProductName] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [menuCategoryId, setMenuCategoryId] = useState<string>("");
  const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [initialPreview, setInitialPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const categoriesUrl = useMemo(() => {
    return brandId ? `/menu/categories?brandId=${brandId}` : "/menu/categories";
  }, [brandId]);

  const groupsUrl = useMemo(() => {
    return brandId ? `/add-on/groups?brandId=${brandId}` : "/add-on/groups";
  }, [brandId]);

  // Fetch product details for accurate prefill
  interface ProductDetails {
    id: number;
    productName: string;
    imageUrl?: string;
    status?: string;
    addOnGroupId?: number | number[];
    menuCategoryId?: number;
    menuCategoryName?: string;
    basePriceDesc?: string;
    basePrice?: number;
    addonCount?: number;
    optionsCount?: number;
  }

  interface ProductDetailsResponse {
    data: ProductDetails;
    timestamp: string;
    success: boolean;
    hasError: boolean;
    messages?: string[];
    code: number;
    paginated: boolean;
  }

  const sanitizeUrl = (url?: string) =>
    url ? url.replace(/`/g, "").trim() : undefined;

  const {
    data: detailsResponse,
    isLoading: detailsLoading,
    isError: detailsError,
  } = useQuery<ProductDetailsResponse>({
    queryKey: ["product-details-for-edit", product?.id],
    queryFn: async () => {
      const res = await apiClient.get(`/product/product-details/${product.id}`);
      return res.data as ProductDetailsResponse;
    },
    enabled: open && Boolean(product?.id),
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: categoriesResponse,
    isLoading: categoriesLoading,
    isError: categoriesError,
  } = useQuery<{ data: MenuCategory[] }>({
    queryKey: ["menu-categories-for-product", brandId],
    queryFn: async () => {
      const res = await apiClient.get(categoriesUrl);
      return res.data;
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });
  const categories = categoriesResponse?.data ?? [];

  const {
    data: groupsResponse,
    isLoading: groupsLoading,
    isError: groupsError,
  } = useQuery<{ data: AddOnGroup[] }>({
    queryKey: ["add-on-groups-for-product", brandId],
    queryFn: async () => {
      const res = await apiClient.get(groupsUrl);
      return res.data;
    },
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });
  const groups = groupsResponse?.data ?? [];

  // Initialize the form when opening by fetching latest product details
  useEffect(() => {
    if (open) {
      const d = detailsResponse?.data;
      if (d) {
        setProductName(d.productName || "");
        setPrice(d.basePrice != null ? String(d.basePrice) : "");
        setMenuCategoryId(
          d.menuCategoryId != null ? String(d.menuCategoryId) : "",
        );
        const groupIds = Array.isArray(d.addOnGroupId)
          ? d.addOnGroupId
          : d.addOnGroupId != null
            ? [d.addOnGroupId]
            : [];
        setSelectedGroupIds(groupIds);
        setImage(null);
        const preview = sanitizeUrl(d.imageUrl) || null;
        setInitialPreview(preview);
        setImagePreview(preview);
      } else if (product) {
        // Fallback to provided product prop if details aren't available yet
        setProductName(product.productName || "");
        setPrice(product.basePrice != null ? String(product.basePrice) : "");
        setMenuCategoryId(
          product.menuCategoryId != null ? String(product.menuCategoryId) : "",
        );
        setSelectedGroupIds([]);
        setImage(null);
        const preview = sanitizeUrl(product.imageUrl) || null;
        setInitialPreview(preview);
        setImagePreview(preview);
      }
    }
    if (!open) {
      setProductName("");
      setPrice("");
      setMenuCategoryId("");
      setSelectedGroupIds([]);
      setImage(null);
      setInitialPreview(null);
      setImagePreview(null);
    }
  }, [open, detailsResponse, product]);

  // Handle preview for newly selected image file
  useEffect(() => {
    if (image) {
      const url = URL.createObjectURL(image);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setImagePreview(initialPreview);
    }
  }, [image, initialPreview]);

  const editMutation = useMutation({
    mutationFn: async () => {
      const trimmedName = productName.trim();
      if (!product?.id) throw new Error("Product ID is required");
      if (!trimmedName) throw new Error("Product name is required");
      const priceNum = Number(price);
      if (!Number.isFinite(priceNum)) throw new Error("Price must be a number");
      if (!menuCategoryId) throw new Error("Menu category is required");

      const params: Record<string, unknown> = {
        id: product.id,
        productName: trimmedName,
        price: priceNum,
        menuCategoryId: Number(menuCategoryId),
        addonGroup: selectedGroupIds,
      };

      const formData = new FormData();
      if (image) {
        formData.append("image", image);
      }

      const res = await apiClient.post("/product", formData, {
        params,
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data as unknown;
    },
    onSuccess: () => {
      toast.success("Product updated successfully");
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
      onOpenChange(false);
    },
    onError: (err: unknown) => {
      const message =
        err && typeof err === "object" && "message" in err
          ? String(
              (err as { message?: string }).message ||
                "Failed to update product",
            )
          : "Failed to update product";
      toast.error(message);
    },
  });

  function toggleGroup(id: number, checked: boolean) {
    setSelectedGroupIds((prev) => {
      const set = new Set(prev);
      if (checked) set.add(id);
      else set.delete(id);
      return Array.from(set);
    });
  }

  const initials = (product?.productName || "-").slice(0, 2).toUpperCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
          <DialogDescription>
            Update product details. Categories and add-on groups are loaded from
            their endpoints.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-8">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage
                src={imagePreview || undefined}
                alt={product.productName}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={editMutation.isPending}
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload new image
            </Button>
            {imagePreview && (
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto"
                onClick={() => {
                  setImage(null);
                  setInitialPreview(null);
                  setImagePreview(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                disabled={editMutation.isPending}
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Clear image</span>
              </Button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setImage(file);
              }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-product-name">Product Name *</Label>
            <Input
              id="edit-product-name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              disabled={editMutation.isPending || detailsLoading}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-product-price">Price *</Label>
            <Input
              id="edit-product-price"
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={editMutation.isPending || detailsLoading}
            />
          </div>

          <div className="grid gap-2">
            <Label>Menu Category *</Label>
            {categoriesLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select
                value={menuCategoryId}
                onValueChange={(value) => setMenuCategoryId(value)}
                disabled={
                  categoriesError || editMutation.isPending || detailsLoading
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      categoriesError
                        ? "Failed to load categories"
                        : "Select a category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.nameEn || c.nameAr || String(c.id)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Add-on Groups</Label>
            {groupsLoading ? (
              <Skeleton className="h-20 w-full" />
            ) : groupsError ? (
              <div className="text-destructive text-sm">
                Failed to load add-on groups
              </div>
            ) : (
              <div className="grid gap-2">
                {groups.map((g) => {
                  const checked = selectedGroupIds.includes(g.id);
                  return (
                    <label key={g.id} className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(val) =>
                          toggleGroup(g.id, Boolean(val))
                        }
                        disabled={editMutation.isPending || detailsLoading}
                      />
                      <span>{g.nameEn || g.nameAr || `Group ${g.id}`}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              aria-busy={editMutation.isPending}
              disabled={editMutation.isPending}
              onClick={() => {
                if (!product?.id) {
                  toast.error("Missing product ID");
                  return;
                }
                if (productName.trim().length === 0) {
                  toast.error("Product name is required");
                  return;
                }
                if (!menuCategoryId) {
                  toast.error("Menu category is required");
                  return;
                }
                editMutation.mutate();
              }}
            >
              {editMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
