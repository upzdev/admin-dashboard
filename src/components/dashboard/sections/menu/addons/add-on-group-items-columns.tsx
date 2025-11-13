"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table/column-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export interface AddOnGroupItem {
  id: number;
  nameEn: string;
  nameAr?: string;
  status: string;
  statusCode?: number;
  brandId?: string;
  brandName?: string;
  brandLogo?: string;
  productType?: string; // "Addons" | "Options"
  hasPriceImpact?: boolean;
  price?: number;
  type?: string; // duplicate of productType in sample
  typeCode?: number;
  groupId?: number;
  groupName?: string;
}

function statusVariant(status: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return "default" as const;
  if (s === "inactive") return "secondary" as const;
  return "outline" as const;
}

export const createAddOnGroupItemsColumns = (
  showBrandInfo: boolean = false,
): ColumnDef<AddOnGroupItem>[] => {
  const columns: ColumnDef<AddOnGroupItem>[] = [];

  if (showBrandInfo) {
    columns.push({
      id: "brand",
      accessorKey: "brandLogo",
      header: "Brand",
      cell: ({ row }) => {
        const logoUrl = row.getValue<string>("brand") as string;
        const brandName = row.original.brandName || "Brand";
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={logoUrl || undefined} alt={brandName} />
              <AvatarFallback>
                {brandName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium">{brandName}</span>
          </div>
        );
      },
      meta: { className: "min-w-[160px]" },
    });
  }

  columns.push({
    accessorKey: "nameEn",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name (EN)" />
    ),
    cell: ({ row }) => {
      const value = row.getValue<string>("nameEn");
      return <div className="font-medium">{value || "-"}</div>;
    },
  });

  columns.push({
    accessorKey: "status",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue<string>("status");
      return <Badge variant={statusVariant(status)}>{status || "-"}</Badge>;
    },
  });

  columns.push({
    accessorKey: "productType",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Type" />
    ),
    cell: ({ row }) => {
      const type = (row.getValue<string>("productType") ||
        row.original.type) as string;
      return <div>{type || "-"}</div>;
    },
  });

  columns.push({
    id: "priceImpact",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Price Impact" />
    ),
    cell: ({ row }) => {
      const hasImpact = !!row.original.hasPriceImpact;
      return (
        <Badge variant={hasImpact ? "default" : "outline"}>
          {hasImpact ? "Impacts price" : "No impact"}
        </Badge>
      );
    },
    meta: { className: "min-w-[140px]" },
  });

  columns.push({
    accessorKey: "price",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Price" />
    ),
    cell: ({ row }) => {
      const price = row.getValue<number>("price");
      const formatted =
        typeof price === "number"
          ? new Intl.NumberFormat(undefined, {
              style: "currency",
              currency: "USD",
            }).format(price)
          : "-";
      return <div>{formatted}</div>;
    },
    meta: { className: "text-right" },
  });

  return columns;
};
