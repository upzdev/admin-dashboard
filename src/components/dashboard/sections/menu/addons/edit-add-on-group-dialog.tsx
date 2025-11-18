"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { AddOnGroup } from "./add-on-groups-columns";

interface EditAddOnGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: AddOnGroup | null;
  brandId: string | null;
  queryKeyToInvalidate: string;
  mode?: "create" | "edit";
}

export function EditAddOnGroupDialog({
  open,
  onOpenChange,
  group,
  brandId,
  queryKeyToInvalidate,
  mode = "edit",
}: EditAddOnGroupDialogProps) {
  const queryClient = useQueryClient();

  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [typeCode, setTypeCode] = useState<number>(0);

  // Fetch product types to populate the type select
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

  // Initialize form values when opening
  useEffect(() => {
    if (group && mode === "edit") {
      setNameEn(group.nameEn || "");
      setNameAr(group.nameAr || "");
      // Try to map productType name to its code
      if (productTypes.length > 0) {
        const match = productTypes.find(
          (pt) =>
            pt.name.toLowerCase() === (group.productType || "").toLowerCase(),
        );
        setTypeCode(match ? match.code : 0);
      } else {
        setTypeCode(0);
      }
    } else {
      setNameEn("");
      setNameAr("");
      setTypeCode(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, open, productTypes.length]);

  const editMutation = useMutation({
    mutationFn: async () => {
      if (!group) throw new Error("No group selected");
      if (!brandId) throw new Error("Missing brandId");

      const trimmedNameEn = nameEn.trim();
      const trimmedNameAr = nameAr.trim();
      if (trimmedNameEn.length === 0) throw new Error("Name (EN) is required");

      const payload = {
        id: group.id,
        nameEn: trimmedNameEn,
        nameAr: trimmedNameAr,
        type: Number(typeCode) || 0,
        brandId,
      };

      const res = await apiClient.put("/add-on/groups", payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Add-on group updated");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to update group";
      toast.error(message);
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!brandId) throw new Error("Missing brandId");

      const trimmedNameEn = nameEn.trim();
      const trimmedNameAr = nameAr.trim();
      if (trimmedNameEn.length === 0) throw new Error("Name (EN) is required");

      const payload = {
        nameEn: trimmedNameEn,
        nameAr: trimmedNameAr,
        type: Number(typeCode) || 0,
        brandId,
      };

      const res = await apiClient.post("/add-on/groups", payload);
      return res.data;
    },
    onSuccess: () => {
      toast.success("Add-on group created");
      onOpenChange(false);
      queryClient.invalidateQueries({ queryKey: [queryKeyToInvalidate] });
    },
    onError: (err: unknown) => {
      const message =
        err instanceof Error ? err.message : "Failed to create group";
      toast.error(message);
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Create Add-on Group" : "Edit Add-on Group"}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Enter group details to create a new add-on group."
              : "Update names and type for this group."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="edit-addon-name-en">Name (EN)</Label>
            <Input
              id="edit-addon-name-en"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-addon-name-ar">Name (AR)</Label>
            <Input
              id="edit-addon-name-ar"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="edit-addon-type">Type</Label>
            <Select
              value={String(typeCode)}
              onValueChange={(val) => setTypeCode(Number(val) || 0)}
              disabled={productTypesLoading || productTypesError}
            >
              <SelectTrigger id="edit-addon-type" className="w-full">
                <SelectValue
                  placeholder={
                    productTypesLoading
                      ? "Loading types…"
                      : productTypesError
                        ? "Failed to load types"
                        : "Select a type"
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
        <div className="flex justify-end gap-2">
          {mode === "edit" ? (
            <Button
              onClick={() => {
                if (!brandId) {
                  toast.error("Missing brandId for update");
                  return;
                }
                if (nameEn.trim().length === 0) {
                  toast.error("Name (EN) is required");
                  return;
                }
                editMutation.mutate();
              }}
              disabled={editMutation.isPending}
            >
              Save changes
            </Button>
          ) : (
            <Button
              onClick={() => {
                if (!brandId) {
                  toast.error("Missing brandId for create");
                  return;
                }
                if (nameEn.trim().length === 0) {
                  toast.error("Name (EN) is required");
                  return;
                }
                createMutation.mutate();
              }}
              disabled={createMutation.isPending}
            >
              Create group
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
