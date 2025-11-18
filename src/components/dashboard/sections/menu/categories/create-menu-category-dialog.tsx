"use client";

import { useEffect, useState } from "react";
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
import apiClient from "@/lib/axios";
import { toast } from "sonner";

interface CreateMenuCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandId: string | null;
  queryKeyToInvalidate: string;
}

export function CreateMenuCategoryDialog({
  open,
  onOpenChange,
  brandId,
  queryKeyToInvalidate,
}: CreateMenuCategoryDialogProps) {
  const queryClient = useQueryClient();

  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [typeCode, setTypeCode] = useState<string | undefined>(undefined);

  // Fetch product types for the type select
  const {
    data: productTypesResponse,
    isLoading: productTypesLoading,
    isError: productTypesError,
  } = useQuery({
    queryKey: ["product-types"],
    queryFn: async () => {
      const res = await apiClient.get("/settings/product-types");
      return res.data as { data: Array<{ name: string; code: number }> };
    },
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });
  const productTypes = productTypesResponse?.data ?? [];

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (open) {
      setNameEn("");
      setNameAr("");
      setTypeCode(undefined);
    }
  }, [open]);

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!brandId) {
        throw new Error("Brand is required to create a category");
      }

      const trimmedNameEn = nameEn.trim();
      const trimmedNameAr = nameAr.trim();
      if (trimmedNameEn.length === 0) {
        throw new Error("Name (EN) is required");
      }
      if (!typeCode) {
        throw new Error("Please select a type");
      }

      const payload = {
        nameEn: trimmedNameEn,
        nameAr: trimmedNameAr,
        type: Number(typeCode),
        brandId,
      };

      return apiClient.post("/menu/category", payload);
    },
    onSuccess: () => {
      toast.success("Category created");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
    },
    onError: (err: unknown) => {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Failed to create category";
      toast.error(msg);
      console.error(err);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Category</DialogTitle>
          <DialogDescription>
            Add a new category with names and type.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="nameEn">Name (EN)</Label>
            <Input
              id="nameEn"
              placeholder="e.g., Burgers"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="nameAr">Name (AR)</Label>
            <Input
              id="nameAr"
              placeholder="مثال: برجر"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label>Type</Label>
            <Select
              value={typeCode}
              onValueChange={(value) => setTypeCode(value)}
              disabled={productTypesLoading || productTypesError}
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    productTypesLoading
                      ? "Loading types..."
                      : productTypesError
                        ? "Failed to load types"
                        : "Select a type"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {productTypes.map((t) => (
                  <SelectItem key={t.code} value={String(t.code)}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            disabled={createMutation.isPending}
            onClick={() => {
              if (!brandId) {
                toast.error("Please select a brand to create a category");
                return;
              }
              if (nameEn.trim().length === 0) {
                toast.error("Name (EN) is required");
                return;
              }
              if (!typeCode) {
                toast.error("Please select a type");
                return;
              }
              createMutation.mutate();
            }}
          >
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
