"use client";

import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// Removed card components; list layout no longer uses cards
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import axios from "@/lib/axios";
import { EditAddOnOptionSheet } from "./edit-add-on-option-sheet";
import type { AddOnGroupItem } from "./add-on-group-items-columns";

export interface AddOnGroup {
  id: number;
  nameEn: string;
  nameAr?: string;
  status?: string;
  productType?: string;
  type?: string;
  brandId?: string;
  brandName?: string;
  brandLogo?: string;
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: AddOnGroup | null;
};

export default function ViewAddOnGroupItemsDialog({
  open,
  onOpenChange,
  group,
}: Props) {
  const apiUrl = group
    ? `/add-on/addon-options?groupId=${String(group.id)}`
    : undefined;
  const groupType = (group?.productType || group?.type || "").toString();
  const groupStatus = (group?.status || "").toString();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [editingItem, setEditingItem] = useState<AddOnGroupItem | null>(null);
  const queryClient = useQueryClient();
  const [deletingItem, setDeletingItem] = useState<AddOnGroupItem | null>(null);
  const [addingOpen, setAddingOpen] = useState<boolean>(false);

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

  function extractItemsPayload(payload: unknown): AddOnGroupItem[] | null {
    if (Array.isArray(payload)) return payload as AddOnGroupItem[];
    if (payload && typeof payload === "object") {
      const dataVal = (payload as Record<string, unknown>).data;
      if (Array.isArray(dataVal)) return dataVal as AddOnGroupItem[];
    }
    return null;
  }

  const {
    data = [],
    isLoading,
    error,
  } = useQuery<AddOnGroupItem[]>({
    queryKey: ["add-on-group-items", group?.id],
    queryFn: async () => {
      if (!apiUrl) return [];
      const res = await axios.get(apiUrl);
      const payload: unknown = res.data;
      if (hasErrorFlag(payload) && payload.hasError) {
        throw new Error(extractMessage(payload) || "Failed to load items");
      }
      const items = extractItemsPayload(payload);
      return items ?? [];
    },
    enabled: !!apiUrl,
  });

  const removeItem = useMutation<
    unknown,
    unknown,
    { id: number; hard: boolean }
  >({
    mutationFn: async ({ id, hard }: { id: number; hard: boolean }) => {
      const body = {
        id,
        performRemoval: !hard,
        performDeletion: hard,
      };
      const res = await axios.post("/add-on/remove", body);
      const payload: unknown = res.data;
      if (hasErrorFlag(payload) && payload.hasError) {
        throw new Error(
          extractMessage(payload) ||
            (hard ? "Permanent delete failed" : "Removal failed"),
        );
      }
      return payload;
    },
    onSuccess: (_data: unknown, variables: { id: number; hard: boolean }) => {
      toast.success(
        variables.hard ? "Item permanently deleted" : "Item removed",
      );
      queryClient.invalidateQueries({
        queryKey: ["add-on-group-items", group?.id],
      });
      setDeletingItem(null);
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : "Failed to delete";
      toast.error(message);
    },
  });

  function openEdit(item: AddOnGroupItem) {
    setEditingItem(item);
  }

  const items: AddOnGroupItem[] = data;

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = search
        ? `${item.nameEn || ""} ${item.nameAr || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
        : true;
      const matchesStatus =
        statusFilter !== "all" ? (item.status || "") === statusFilter : true;
      const typeValue = item.productType || item.type || "";
      const matchesType =
        typeFilter !== "all" ? typeValue === typeFilter : true;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [items, search, statusFilter, typeFilter]);

  function statusVariant(status?: string) {
    const s = (status || "").toLowerCase();
    if (s === "active") return "default" as const;
    if (s === "inactive") return "secondary" as const;
    return "outline" as const;
  }

  function formatPrice(price?: number) {
    if (typeof price !== "number") return "-";
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: "USD",
      }).format(price);
    } catch {
      return `${price}`;
    }
  }

  // Read-only mode: editing disabled

  // Update handled by child component

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={group?.brandLogo || undefined}
                  alt={group?.brandName || "Brand"}
                />
                <AvatarFallback>
                  {(group?.brandName || "").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span>{group?.nameEn || "Group Items"}</span>
            </DialogTitle>
            <DialogDescription>
              {group?.brandName ? `Brand: ${group.brandName}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {groupType && <Badge variant="outline">{groupType}</Badge>}
            {groupStatus && <Badge variant="outline">{groupStatus}</Badge>}
            {group?.brandName && (
              <Badge variant="outline">{group.brandName}</Badge>
            )}
          </div>

          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Input
              placeholder="Search add-ons and options"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 w-[180px] sm:w-[240px]"
            />
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v)}
            >
              <SelectTrigger className="h-8 w-[160px]">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent side="top">
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v)}>
              <SelectTrigger className="h-8 w-[160px]">
                <SelectValue placeholder="Filter type" />
              </SelectTrigger>
              <SelectContent side="top">
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="Addons">Addons</SelectItem>
                <SelectItem value="Options">Options</SelectItem>
              </SelectContent>
            </Select>
            <Button
              size="sm"
              className="ml-auto"
              onClick={() => setAddingOpen(true)}
            >
              <Plus className="mr-2 h-4 w-4" /> Add Item
            </Button>
          </div>

          {error && (
            <div className="rounded-md border p-3 text-sm text-red-600">
              Failed to load items.
            </div>
          )}

          {isLoading ? (
            <div className="rounded-md border">
              <ul className="divide-y">
                {Array.from({ length: 4 }).map((_, i) => (
                  <li key={i} className="flex items-center justify-between p-3">
                    <Skeleton className="h-4 w-40" />
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-8 w-8" />
                      <Skeleton className="h-8 w-8" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : filtered.length ? (
            <div className="rounded-md border">
              <ul className="divide-y">
                {filtered.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 p-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="truncate font-semibold">
                        {item.nameEn}
                      </span>
                      {item.nameAr && (
                        <span className="text-muted-foreground truncate">
                          {item.nameAr}
                        </span>
                      )}
                      {(item.productType || item.type) && (
                        <Badge variant="outline">
                          {item.productType || item.type}
                        </Badge>
                      )}
                      <Badge variant={statusVariant(item.status)}>
                        {item.status || "-"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium">
                        {formatPrice(item.price)}
                      </span>
                      <Badge
                        variant={item.hasPriceImpact ? "default" : "outline"}
                      >
                        {item.hasPriceImpact ? "Impacts price" : "No impact"}
                      </Badge>
                      <Button
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => openEdit(item)}
                        aria-label="Edit item"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        className="h-8 w-8 p-0"
                        onClick={() => setDeletingItem(item)}
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="text-muted-foreground rounded-md border p-6 text-center text-sm">
              No items found.
            </div>
          )}
        </DialogContent>
      </Dialog>
      <EditAddOnOptionSheet
        open={addingOpen || !!editingItem}
        onOpenChange={(o) => {
          if (!o) {
            setAddingOpen(false);
            setEditingItem(null);
          }
        }}
        item={addingOpen ? null : editingItem}
        group={group ? { id: group.id, brandId: group.brandId } : null}
        groupType={group ? group.productType || group.type : undefined}
        mode={addingOpen ? "create" : "edit"}
        onSaved={() => {
          queryClient.invalidateQueries({
            queryKey: ["add-on-group-items", group?.id],
          });
          setAddingOpen(false);
          setEditingItem(null);
        }}
      />

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deletingItem}
        onOpenChange={(o) => !o && setDeletingItem(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Item</DialogTitle>
            <DialogDescription>
              {deletingItem
                ? `Are you sure you want to delete "${deletingItem.nameEn}"?`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">Choose removal type:</p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDeletingItem(null)}
                disabled={removeItem.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  deletingItem &&
                  removeItem.mutate({ id: deletingItem.id, hard: false })
                }
                disabled={removeItem.isPending}
              >
                Remove
              </Button>
              <Button
                variant="destructive"
                onClick={() =>
                  deletingItem &&
                  removeItem.mutate({ id: deletingItem.id, hard: true })
                }
                disabled={removeItem.isPending}
              >
                Delete permanently
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
