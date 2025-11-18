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
import { Edit, Eye, ListChecks, MoreHorizontal, Power } from "lucide-react";

export interface Product {
  id: number;
  productName: string;
  imageUrl?: string;
  status: string;
  menuCategoryId?: number;
  menuCategoryName?: string;
  basePriceDesc?: string;
  basePrice?: number;
}

function statusVariant(status: string) {
  const s = (status || "").toLowerCase();
  if (s === "active") return "default" as const;
  if (s === "inactive") return "secondary" as const;
  return "outline" as const;
}

export const createProductColumns = (
  onViewDetails?: (product: Product) => void,
  onViewOptions?: (product: Product) => void,
  onChangeStatus?: (product: Product) => void,
  onEdit?: (product: Product) => void,
): ColumnDef<Product>[] => {
  const columns: ColumnDef<Product>[] = [];

  columns.push({
    id: "product",
    accessorKey: "productName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Product" />
    ),
    cell: ({ row }) => {
      const name = row.getValue<string>("product");
      const imageUrl = row.original.imageUrl;
      const initials = (name || "-").slice(0, 2).toUpperCase();
      return (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={imageUrl || undefined} alt={name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <span className="font-medium">{name || "-"}</span>
        </div>
      );
    },
    meta: { className: "min-w-[200px]" },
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
    accessorKey: "menuCategoryName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Category" />
    ),
    cell: ({ row }) => {
      const value = row.getValue<string>("menuCategoryName");
      return <div className="font-medium">{value || "-"}</div>;
    },
  });

  columns.push({
    accessorKey: "basePriceDesc",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Base Price" />
    ),
    cell: ({ row }) => {
      const value = row.getValue<string>("basePriceDesc");
      return <div className="text-right">{value || "-"}</div>;
    },
    meta: { className: "text-right" },
  });

  if (onViewDetails || onViewOptions || onChangeStatus || onEdit) {
    columns.push({
      id: "actions",
      header: "",
      meta: { className: "w-[60px]" },
      cell: ({ row }) => {
        const product = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              {onViewDetails && (
                <DropdownMenuItem onClick={() => onViewDetails(product)}>
                  <Eye className="mr-2 h-4 w-4" />
                  View details
                </DropdownMenuItem>
              )}
              {/* {onViewOptions && (
                <DropdownMenuItem onClick={() => onViewOptions(product)}>
                  <ListChecks className="mr-2 h-4 w-4" />
                  View add-ons
                </DropdownMenuItem>
              )} */}
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(product)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit product
                </DropdownMenuItem>
              )}
              {onChangeStatus && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onChangeStatus(product)}>
                    <Power className="mr-2 h-4 w-4" />
                    Change status
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    });
  }

  return columns;
};
