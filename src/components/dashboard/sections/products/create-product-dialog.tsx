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
import { Upload, Image as ImageIcon, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface CreateProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: string | null;
  queryKeyToInvalidate: string;
}

export function CreateProductDialog({
  open,
  onOpenChange,
  brandId,
  queryKeyToInvalidate,
}: CreateProductDialogProps) {
  const queryClient = useQueryClient();

  const [productName, setProductName] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [menuCategoryId, setMenuCategoryId] = useState<string>("");
  const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const categoriesUrl = useMemo(() => {
    return brandId ? `/menu/categories?brandId=${brandId}` : "/menu/categories";
  }, [brandId]);

  const groupsUrl = useMemo(() => {
    return brandId ? `/add-on/groups?brandId=${brandId}` : "/add-on/groups";
  }, [brandId]);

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

  useEffect(() => {
    if (!open) {
      setProductName("");
      setPrice("");
      setMenuCategoryId("");
      setSelectedGroupIds([]);
      setImage(null);
      setImagePreview(null);
    }
  }, [open]);

  useEffect(() => {
    if (image) {
      const url = URL.createObjectURL(image);
      setImagePreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setImagePreview(null);
    }
  }, [image]);

  const createMutation = useMutation({
    mutationFn: async () => {
      const trimmedName = productName.trim();
      if (!trimmedName) throw new Error("Product name is required");
      const priceNum = Number(price);
      if (!Number.isFinite(priceNum)) throw new Error("Price must be a number");
      if (!menuCategoryId) throw new Error("Menu category is required");

      const params: Record<string, unknown> = {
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
      if (res.data?.hasError === true) {
        throw new Error(res.data?.messages?.[0] || "Failed to create product");
      }
      return res.data;
    },
    onSuccess: () => {
      toast.success("Product created successfully");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : "Failed to create product";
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Create Product</DialogTitle>
          <DialogDescription>
            Enter product details. Categories and add-on groups are loaded from
            their endpoints.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-8">
          <div className="grid gap-2">
            <Label htmlFor="product-name">Product Name *</Label>
            <Input
              id="product-name"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              disabled={createMutation.isPending}
              placeholder="e.g. Cheeseburger"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="product-price">Price *</Label>
            <Input
              id="product-price"
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={createMutation.isPending}
              placeholder="e.g. 9.99"
            />
          </div>

          <div className="grid gap-2">
            <Label>Menu Category *</Label>
            {categoriesLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select
                value={menuCategoryId}
                onValueChange={setMenuCategoryId}
                disabled={createMutation.isPending || categoriesError}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      categoriesError ? "Failed to load" : "Select category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.nameEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Add-on Groups</Label>
            {groupsLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : groupsError ? (
              <div className="text-sm text-red-600">
                Failed to load add-on groups
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {groups.map((g) => {
                  const checked = selectedGroupIds.includes(g.id);
                  return (
                    <label key={g.id} className="flex items-center gap-2">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(val) =>
                          toggleGroup(g.id, Boolean(val))
                        }
                        disabled={createMutation.isPending}
                      />
                      <span className="truncate">{g.nameEn}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="product-image">Product Image</Label>
            <div
              className="bg-muted/30 rounded-lg border border-dashed p-4 sm:p-5"
              onDragOver={(e) => {
                e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (!file) return;
                if (!file.type.startsWith("image/")) {
                  toast.error("Please upload an image file");
                  return;
                }
                if (file.size > 5 * 1024 * 1024) {
                  toast.error("Image must be 5MB or smaller");
                  return;
                }
                setImage(file);
              }}
            >
              <div className="flex items-center gap-4">
                <div className="bg-background flex h-16 w-16 items-center justify-center overflow-hidden rounded-md border">
                  {imagePreview ? (
                    <Avatar className="h-16 w-16">
                      <AvatarImage
                        src={imagePreview}
                        alt="Selected image preview"
                      />
                      <AvatarFallback>IMG</AvatarFallback>
                    </Avatar>
                  ) : (
                    <ImageIcon className="text-muted-foreground h-6 w-6" />
                  )}
                </div>
                <div className="flex flex-1 items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {image ? image.name : "Drag and drop or click to upload"}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      PNG, JPG up to 5MB
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {image && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setImage(null)}
                        disabled={createMutation.isPending}
                        aria-label="Remove image"
                        title="Remove image"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={createMutation.isPending}
                    >
                      <Upload className="mr-2 h-4 w-4" /> Select Image
                    </Button>
                  </div>
                </div>
              </div>
              <Input
                ref={fileInputRef}
                id="product-image"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  if (!file) {
                    setImage(null);
                    return;
                  }
                  if (!file.type.startsWith("image/")) {
                    toast.error("Please upload an image file");
                    return;
                  }
                  if (file.size > 5 * 1024 * 1024) {
                    toast.error("Image must be 5MB or smaller");
                    return;
                  }
                  setImage(file);
                }}
                disabled={createMutation.isPending}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={() => createMutation.mutate()}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Creating…" : "Create Product"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
