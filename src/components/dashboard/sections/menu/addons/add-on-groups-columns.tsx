"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table/column-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Edit, List, MoreHorizontal, Plus, Trash2 } from "lucide-react";

export interface AddOnGroup {
  id: number;
  nameEn: string;
  nameAr: string;
  status: string;
  brandId?: string;
  brandName?: string;
  brandLogo?: string;
  productType?: string;
  numberOfAssignedItems?: number;
}

function statusVariant(status: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return "default" as const;
  if (s === "inactive") return "secondary" as const;
  return "outline" as const;
}

export const createAddOnGroupsColumns = (
  showBrandInfo: boolean = false,
  onEditGroup?: (group: AddOnGroup) => void,
  onViewItems?: (group: AddOnGroup) => void,
  onAddItem?: (group: AddOnGroup) => void,
  onEditItem?: (group: AddOnGroup) => void,
  onRemoveItem?: (group: AddOnGroup) => void,
): ColumnDef<AddOnGroup>[] => {
  const columns: ColumnDef<AddOnGroup>[] = [];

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
    accessorKey: "nameAr",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Name (AR)" />
    ),
    cell: ({ row }) => {
      const value = row.getValue<string>("nameAr");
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
      const type = row.getValue<string>("productType");
      return <div>{type || "-"}</div>;
    },
  });

  columns.push({
    accessorKey: "numberOfAssignedItems",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="# Items" />
    ),
    cell: ({ row }) => {
      const count = row.getValue<number>("numberOfAssignedItems");
      return <div>{typeof count === "number" ? count : 0}</div>;
    },
    meta: { className: "text-right" },
  });

  // Actions column
  if (onEditGroup || onViewItems || onAddItem || onEditItem || onRemoveItem) {
    columns.push({
      id: "actions",
      header: "",
      meta: { className: "w-[60px]" },
      cell: ({ row }) => {
        const group = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              {onEditGroup && (
                <DropdownMenuItem onClick={() => onEditGroup(group)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit add-on group
                </DropdownMenuItem>
              )}
              {onViewItems && (
                <DropdownMenuItem onClick={() => onViewItems(group)}>
                  <List className="mr-2 h-4 w-4" />
                  View group items
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    });
  }

  return columns;
};
