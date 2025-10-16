"use client";
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table/column-header";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Brand } from "@/types/brand";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, Edit, Trash2, RefreshCw } from "lucide-react";

export const createBrandColumns = (
  onView: (brandId: string) => void,
  onEdit: (brandId: string) => void,
  onToggleStatus: (brand: Brand) => void,
): ColumnDef<Brand>[] => [
  {
    accessorKey: "brandLogoUrl",
    header: "Logo",
    cell: ({ row }) => {
      const logoUrl = row.getValue<string>("brandLogoUrl");
      const brandName = row.original.brandName;

      return (
        <Avatar className="h-10 w-10">
          <AvatarImage src={logoUrl || undefined} alt={brandName} />
          <AvatarFallback>
            {brandName?.slice(0, 2).toUpperCase() || "BR"}
          </AvatarFallback>
        </Avatar>
      );
    },
  },
  {
    accessorKey: "brandName",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Brand Name" />
    ),
    cell: ({ row }) => {
      const brandName = row.getValue<string>("brandName");
      return <div className="font-medium">{brandName || "-"}</div>;
    },
  },
  {
    id: "contactName",
    accessorFn: (row) => row.contactInfo?.contactName,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Contact Person" />
    ),
    cell: ({ row }) => {
      const contactName = row.original.contactInfo?.contactName;
      return <div>{contactName || "-"}</div>;
    },
    filterFn: (row, id, value) => {
      const contactName = row.original.contactInfo?.contactName;
      return contactName
        ? contactName.toLowerCase().includes(value.toLowerCase())
        : false;
    },
  },
  {
    id: "contactEmail",
    accessorFn: (row) => row.contactInfo?.contactEmail,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
    cell: ({ row }) => {
      const email = row.original.contactInfo?.contactEmail;
      return <div className="max-w-[200px] truncate">{email || "-"}</div>;
    },
  },
  {
    id: "categoryId",
    accessorFn: (row) => row.category?.categoryName,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Category" />
    ),
    cell: ({ row }) => {
      const categoryName = row.original.category?.categoryName;
      return <div>{categoryName || "-"}</div>;
    },
    filterFn: (row, id, value) => {
      return value.includes(row.original.category?.categoryName);
    },
  },
  {
    id: "country",
    accessorFn: (row) => row.contactInfo?.country,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Country" />
    ),
    cell: ({ row }) => {
      const country = row.original.contactInfo?.country;
      return <div>{country || "-"}</div>;
    },
    filterFn: (row, id, value) => {
      return value.includes(row.original.contactInfo?.country);
    },
  },
  {
    id: "status",
    accessorKey: "accountStatus",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const statusName = row.original.accountStatus || "Unknown";

      return (
        <Badge
          variant={
            statusName === "Active"
              ? "default"
              : statusName === "Pending"
                ? "secondary"
                : "outline"
          }
        >
          {statusName}
        </Badge>
      );
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id));
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const brand = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onView(brand.brandId)}>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(brand.brandId)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onToggleStatus(brand)}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Change Status
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
