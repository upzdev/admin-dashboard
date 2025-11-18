"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { MenuCategory } from "./menu-categories-columns";
import { useQuery } from "@tanstack/react-query";

interface EditMenuCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: MenuCategory | null;
  brandId: string | null;
  queryKeyToInvalidate: string;
}

export function EditMenuCategoryDialog({
  open,
  onOpenChange,
  category,
  brandId,
  queryKeyToInvalidate,
}: EditMenuCategoryDialogProps) {
  const queryClient = useQueryClient();

  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [type, setType] = useState<number>(0);

  // Fetch product types for the type select
  const {
    data: productTypesResponse,
    isLoading: productTypesLoading,
    isError: productTypesError,
  } = useQuery({
    queryKey: ["product-types"],
    queryFn: async () => {
      const res = await apiClient.get("/settings/product-types");
      return res.data as {
        data: Array<{ name: string; code: number }>;
      };
    },
    staleTime: 5 * 60 * 1000,
  });
  const productTypes = productTypesResponse?.data ?? [];

  useEffect(() => {
    if (category) {
      setNameEn(category.nameEn || "");
      setNameAr(category.nameAr || "");
      setType(typeof category.type === "number" ? category.type : 0);
    }
  }, [category]);

  const editMutation = useMutation({
    mutationFn: async () => {
      if (!category) throw new Error("No category selected");
      if (!brandId) throw new Error("Missing brandId");

      const trimmedNameEn = nameEn.trim();
      const trimmedNameAr = nameAr.trim();

      // Build payload only with edited values
      const payload: Record<string, unknown> = {
        id: category.id,
        brandId,
      };

      if (trimmedNameEn !== (category.nameEn ?? "")) {
        if (trimmedNameEn.length === 0) {
          throw new Error("Name (EN) is required");
        }
        payload.nameEn = trimmedNameEn;
      }
      if (trimmedNameAr !== (category.nameAr ?? "")) {
        payload.nameAr = trimmedNameAr;
      }
      if (
        typeof type === "number" &&
        type !== (typeof category.type === "number" ? category.type : undefined)
      ) {
        payload.type = type;
      }

      // If no changes detected, prevent request
      const changedKeys = Object.keys(payload).filter(
        (k) => !["id", "brandId"].includes(k),
      );
      if (changedKeys.length === 0) {
        throw new Error("No changes to save");
      }

      return apiClient.put(`/menu/category`, payload);
    },
    onSuccess: () => {
      toast.success("Category updated");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Failed to update category";
      toast.error(msg);
      console.error(err);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Category</DialogTitle>
          <DialogDescription>Update category names and type.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-name-en">Name (EN)</Label>
            <Input
              id="edit-name-en"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-name-ar">Name (AR)</Label>
            <Input
              id="edit-name-ar"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-type">Type</Label>
            <Select
              value={String(type)}
              onValueChange={(val) => setType(Number(val) || 0)}
              disabled={productTypesLoading || productTypesError}
            >
              <SelectTrigger id="edit-type" className="w-full">
                <SelectValue
                  placeholder={
                    productTypesLoading ? "Loading types…" : "Select a type"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {productTypes.map((pt) => (
                  <SelectItem key={pt.code} value={String(pt.code)}>
                    {pt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              if (!brandId) {
                toast.error("Missing brandId for update");
                return;
              }
              // Name (EN) is required only when edited; we pre-check here to give fast feedback
              if (
                nameEn.trim().length === 0 &&
                (category?.nameEn ?? "").trim() !== ""
              ) {
                toast.error("Name (EN) is required");
                return;
              }
              editMutation.mutate();
            }}
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
