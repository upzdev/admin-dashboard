"use client";

import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "@/lib/axios";
import { toast } from "sonner";
import type { AddOnGroupItem } from "./add-on-group-items-columns";

type EditSheetGroupRef = { id: number; brandId?: string };

type EditAddOnOptionSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: AddOnGroupItem | null;
  group: EditSheetGroupRef | null;
  onSaved?: () => void;
  groupType?: string;
  mode?: "create" | "edit";
};

type EditForm = {
  nameEn: string;
  nameAr: string;
  typeCode?: number;
  brandId?: string;
  hasPriceImpact: boolean;
  price: string;
};

// Narrow API payloads safely without using `any`
function hasErrorFlag(
  payload: unknown,
): payload is { hasError: boolean; message?: unknown } {
  if (payload === null || typeof payload !== "object") return false;
  const maybeHasError = (payload as Record<string, unknown>).hasError;
  return typeof maybeHasError === "boolean";
}

function extractMessage(payload: unknown): string | undefined {
  if (payload === null || typeof payload !== "object") return undefined;
  const msg = (payload as Record<string, unknown>).message;
  return typeof msg === "string" ? msg : undefined;
}

export function EditAddOnOptionSheet({
  open,
  onOpenChange,
  item,
  group,
  onSaved,
  groupType,
  mode = "edit",
}: EditAddOnOptionSheetProps) {
  const [form, setForm] = useState<EditForm>({
    nameEn: "",
    nameAr: "",
    typeCode: undefined,
    brandId: undefined,
    hasPriceImpact: false,
    price: "",
  });
  const [formErrors, setFormErrors] = useState<{
    price?: string;
    nameEn?: string;
    brandId?: string;
    type?: string;
  }>({});

  // Initialize form when opening with an item
  useEffect(() => {
    if (!open || !item) return;
    setForm({
      nameEn: item.nameEn || "",
      nameAr: item.nameAr || "",
      typeCode: typeof item.typeCode === "number" ? item.typeCode : undefined,
      brandId: item.brandId || group?.brandId || undefined,
      hasPriceImpact: !!item.hasPriceImpact,
      price: typeof item.price === "number" ? String(item.price) : "",
    });
    setFormErrors({});
  }, [open, item, group?.brandId]);

  // Initialize form for create mode (no item)
  useEffect(() => {
    if (!open || item) return;
    setForm({
      nameEn: "",
      nameAr: "",
      typeCode: undefined,
      brandId: group?.brandId || undefined,
      hasPriceImpact: false,
      price: "",
    });
    setFormErrors({});
  }, [open, item, group?.brandId]);

  // Normalize free-text price into a number
  function parsePriceInput(input: string): number | null {
    const trimmed = (input || "").trim();
    if (!trimmed) return null;
    let normalized = trimmed.replace(/\s+/g, "");
    const hasDot = normalized.includes(".");
    const hasComma = normalized.includes(",");
    if (hasDot && hasComma) {
      // Assume "," is decimal and "." are thousands separators: 1.234,56 -> 1234.56
      normalized = normalized.replace(/\./g, "").replace(/,/g, ".");
    } else if (hasComma) {
      // Treat comma as decimal separator: 12,5 -> 12.5
      normalized = normalized.replace(/,/g, ".");
    }
    // Remove any non-numeric/non-decimal characters (currency symbols, letters)
    normalized = normalized.replace(/[^0-9.]/g, "");
    const value = parseFloat(normalized);
    return Number.isFinite(value) ? value : null;
  }

  // Fetch product types for the select
  const {
    data: productTypesResponse,
    isLoading: productTypesLoading,
    isError: productTypesError,
  } = useQuery<{ data: Array<{ name: string; code: number }> } | undefined>({
    queryKey: ["product-types"],
    queryFn: async () => {
      const res = await axios.get("/settings/product-types");
      const payload: unknown = res.data;
      if (hasErrorFlag(payload) && payload.hasError) {
        throw new Error(
          extractMessage(payload) || "Failed to load product types",
        );
      }
      return payload as { data: Array<{ name: string; code: number }> };
    },
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });
  const productTypes = productTypesResponse?.data ?? [];

  // If typeCode missing, map by name from item or parent when types load
  useEffect(() => {
    if (!open) return;
    if (form.typeCode !== undefined) return;
    if (productTypes.length === 0) return;
    const sourceType = (
      item?.productType ||
      item?.type ||
      groupType ||
      ""
    ).toLowerCase();
    if (!sourceType) return;
    const match = productTypes.find(
      (pt) => pt.name.toLowerCase() === sourceType,
    );
    if (match && form.typeCode !== match.code) {
      setForm((f) => ({ ...f, typeCode: match.code }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item, groupType, productTypes.length, form.typeCode]);

  const saveOption = useMutation({
    mutationFn: async () => {
      if (!group) throw new Error("Missing group context");
      const parsedPrice = form.hasPriceImpact ? parsePriceInput(form.price) : 0;
      if (
        form.hasPriceImpact &&
        (parsedPrice === null || Number.isNaN(parsedPrice))
      ) {
        throw new Error("Invalid price format");
      }
      const commonBody = {
        nameEn: form.nameEn,
        nameAr: form.nameAr,
        type: form.typeCode,
        brandId: form.brandId,
        groupId: group.id,
        hasPriceImpact: !!form.hasPriceImpact,
        price: !!form.hasPriceImpact ? Number(parsedPrice || 0) : 0,
      };
      const res =
        mode === "create" || !item
          ? await axios.post("/add-on/addon-options", commonBody)
          : await axios.put("/add-on/addon-options", {
              id: item.id,
              ...commonBody,
            });
      const payload: unknown = res.data;
      if (hasErrorFlag(payload) && payload.hasError) {
        throw new Error(
          extractMessage(payload) ||
            (mode === "create" || !item ? "Create failed" : "Update failed"),
        );
      }
      return payload;
    },
    onSuccess: () => {
      toast.success(
        mode === "create" || !item ? "Item created" : "Item updated",
      );
      onOpenChange(false);
      onSaved?.();
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error
          ? err.message
          : mode === "create" || !item
            ? "Failed to create item"
            : "Failed to update item";
      toast.error(message);
      // keep sheet open for correction
    },
  });

  function validateAndSubmit() {
    const errors: {
      price?: string;
      nameEn?: string;
      brandId?: string;
      type?: string;
    } = {};
    if (!form.nameEn.trim()) errors.nameEn = "Name (EN) is required";
    if (!form.brandId || !String(form.brandId).trim())
      errors.brandId = "Brand ID is required";
    if (typeof form.typeCode !== "number")
      errors.type = "Type code missing from item data";
    if (form.hasPriceImpact) {
      const parsed = parsePriceInput(form.price);
      if (parsed === null) {
        errors.price = "Enter a valid price (e.g. 12.50 or 12,50)";
      }
    }
    setFormErrors(errors);
    if (Object.keys(errors).length === 0) {
      saveOption.mutate();
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Edit Add-on Option</SheetTitle>
          <SheetDescription>
            Update the option details and save changes.
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col gap-3 px-4">
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-3">
              <Label htmlFor="nameEn">Name (EN)</Label>
              <Input
                id="nameEn"
                value={form.nameEn}
                onChange={(e) =>
                  setForm((f) => ({ ...f, nameEn: e.target.value }))
                }
              />
              {formErrors.nameEn && (
                <p className="mt-1 text-xs text-red-600">{formErrors.nameEn}</p>
              )}
            </div>
            <div className="space-y-3">
              <Label htmlFor="nameAr">Name (AR)</Label>
              <Input
                id="nameAr"
                value={form.nameAr}
                onChange={(e) =>
                  setForm((f) => ({ ...f, nameAr: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-option-type">Type</Label>
            <Select
              value={
                form.typeCode !== undefined ? String(form.typeCode) : undefined
              }
              onValueChange={() => {}}
              disabled
            >
              <SelectTrigger id="edit-option-type" className="w-full">
                <SelectValue
                  placeholder={
                    productTypesLoading
                      ? "Loading types…"
                      : productTypesError
                        ? "Failed to load types"
                        : "Type"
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
            {formErrors.type && (
              <p className="text-xs text-red-600">{formErrors.type}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="hasPriceImpact">Has Price Impact</Label>
            <Switch
              id="hasPriceImpact"
              checked={form.hasPriceImpact}
              onCheckedChange={(v) =>
                setForm((f) => ({ ...f, hasPriceImpact: v }))
              }
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="price">Price</Label>
            <Input
              id="price"
              type="text"
              value={form.price}
              onChange={(e) =>
                setForm((f) => ({ ...f, price: e.target.value }))
              }
              disabled={!form.hasPriceImpact}
            />
            {formErrors.price && (
              <p className="mt-1 text-xs text-red-600">{formErrors.price}</p>
            )}
          </div>

          <div className="mt-2 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={saveOption.isPending}
            >
              Cancel
            </Button>
            <Button onClick={validateAndSubmit} disabled={saveOption.isPending}>
              Save
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
